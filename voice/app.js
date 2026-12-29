/**
 * Voice Studio — Client-side Charity Voice-Over App Controller
 * Powered by Kyutai Pocket TTS (ONNX Runtime Web) via hemanth/pocket-voice worker.
 */

import { PCMPlayerWorklet as PCMPlayer } from "./PCMPlayerWorklet.js";

const SAMPLE_RATE = 24000;
const DB_NAME = "charity-voice-studio-db";
const DB_VERSION = 1;
const STORE_NAME = "voices";
const IS_IOS =
  /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const MAX_CLONE_SECONDS = IS_IOS ? 10 : 20;

const CALIBRATION_PROMPTS = {
  appeal: {
    text: "For most of us, a warm meal at the end of the day is something we never have to think twice about. Right now, for thousands of families in our community, it’s the hardest question they face every evening. Just ten pounds can provide a week of essentials for a family in need. Please visit our page today and give what you can—together, we can make sure no one is left behind.",
    note: "Recommended — captures empathy, steady pacing, numbers, and a hopeful call to action.",
  },
  storyteller: {
    text: "Thank you so much for taking a moment to listen today. Every small act of kindness adds up to real, lasting change for the people who need it most. With your support, we can bring hope, warmth, and practical help straight to our community.",
    note: "Shorter conversational read — great for warm donor thank-you notes and updates.",
  },
};

const SCRIPT_PRESETS = {
  appeal:
    "Right now, families across our community are facing an impossible choice between heating their homes and putting food on the table. With your help, we can change that tonight. Just fifteen pounds provides a warm meal parcel and winter essentials for a household in need. Please visit our fundraising page and give what you can today.",
  thankyou:
    "Thank you so much for your generous support. Because of people like you, over four hundred local families received hot meals and warm care this month. Every gift truly matters, and we couldn't do this without you.",
  impact:
    "Six months ago, our community kitchen opened its doors with a single promise: no neighbour left behind. Thanks to your donations, we've now served more than twelve thousand fresh meals and helped dozens of families get back on their feet. Together, we're building something that lasts.",
};

const VOICE_PERSONAS = {
  alba: { label: "Alba", desc: "Warm British narrator" },
  charles: { label: "Charles", desc: "Deep & commanding" },
  anna: { label: "Anna", desc: "Calm & clear" },
  eve: { label: "Eve", desc: "Crisp & friendly" },
  liam: { label: "Liam", desc: "Steady storyteller" },
  olivia: { label: "Olivia", desc: "Poised & expressive" },
  noah: { label: "Noah", desc: "Measured cadence" },
  maya: { label: "Maya", desc: "Bright & energetic" },
  jean: { label: "Jean", desc: "Deep baritone" },
  sam: { label: "Sam", desc: "Relaxed & natural" },
};

class VoiceStudio {
  constructor() {
    this.worker = null;
    this.player = null;
    this.audioContext = null;
    this.isWorkerReady = false;
    this.isGenerating = false;
    this.isEncoding = false;

    // Recording & mic meter
    this.mediaRecorder = null;
    this.recordedChunks = [];
    this.recordingTimer = null;
    this.recordingSeconds = 0;
    this.micStream = null;
    this.micAnalyser = null;
    this.micMeterRaf = null;

    // Cloning & saved voices
    this.customVoiceLoaded = false;
    this.activeVoice = "alba";
    this.activeCustomLabel = "Cloned Voice";
    this.activeSavedVoiceId = null;
    this.lastClonedPCM = null;
    this.isLoadingSavedVoice = false;
    this.refAudioUrl = null;
    this.builtinVoices = [];

    // Output playback & WAV export
    this.generationStartTime = 0;
    this.currentChunks = [];
    this.lastAudioUrl = null;
    this.rtfMovingAvg = 0;
    this.deferStreamEnd = false;
    this.finalizeTimer = null;

    this.el = {
      statusDot: document.getElementById("status-dot"),
      statusText: document.getElementById("status-text"),
      engineBanner: document.getElementById("engine-banner"),
      engineBannerTitle: document.getElementById("engine-banner-title"),
      engineBannerDetail: document.getElementById("engine-banner-detail"),

      calibrationText: document.getElementById("calibration-text"),
      calibrationNote: document.getElementById("calibration-note"),
      btnCopyPrompt: document.getElementById("btn-copy-prompt"),

      btnRecord: document.getElementById("btn-record"),
      recordLabel: document.getElementById("record-label"),
      recTimer: document.getElementById("rec-timer"),
      recordHint: document.getElementById("record-hint"),
      micMeterFill: document.getElementById("mic-meter-fill"),

      dropzone: document.getElementById("dropzone"),
      fileUpload: document.getElementById("file-upload"),
      uploadLabel: document.getElementById("upload-label"),

      cloneFeedback: document.getElementById("clone-feedback"),
      cloneStatus: document.getElementById("clone-status"),
      cloneNote: document.getElementById("clone-note"),
      btnOpenSave: document.getElementById("btn-open-save"),
      refPreview: document.getElementById("ref-preview"),
      refAudio: document.getElementById("ref-audio"),

      savedVoicesList: document.getElementById("saved-voices-list"),
      savedEmpty: document.getElementById("saved-empty"),
      voiceGallery: document.getElementById("voice-gallery"),

      activeVoiceChip: document.getElementById("active-voice-chip"),
      activeVoiceLabel: document.getElementById("active-voice-label"),
      voiceSelect: document.getElementById("voice-select"),
      langSelect: document.getElementById("language-select"),

      textInput: document.getElementById("text-input"),
      charCount: document.getElementById("char-count"),
      wordCount: document.getElementById("word-count"),
      estDuration: document.getElementById("est-duration"),

      btnGenerate: document.getElementById("btn-generate"),
      btnStop: document.getElementById("btn-stop"),

      waveform: document.getElementById("waveform"),
      waveformPlaceholder: document.getElementById("waveform-placeholder"),
      statTTFB: document.getElementById("stat-ttfb"),
      statRTFx: document.getElementById("stat-rtfx"),
      statDuration: document.getElementById("stat-duration"),
      outputPlayer: document.getElementById("output-player"),
      outputAudio: document.getElementById("output-audio"),
      outputNote: document.getElementById("output-note"),
      btnDownload: document.getElementById("btn-download"),

      saveModal: document.getElementById("save-modal"),
      saveInput: document.getElementById("save-voice-name"),
      saveCancel: document.getElementById("save-cancel"),
      saveConfirm: document.getElementById("save-confirm"),
    };

    this.el.recordHint.textContent = `Use your mic (auto-stops at ${MAX_CLONE_SECONDS}s)`;
    this.updateScriptStats();
    this.bindEvents();
    this.setupWaveform();
    this.loadSavedVoices();
    this.initWorker();
  }

  bindEvents() {
    // Calibration prompt tabs
    document.querySelectorAll(".prompt-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        const key = tab.dataset.prompt;
        const prompt = CALIBRATION_PROMPTS[key];
        if (!prompt) return;
        document.querySelectorAll(".prompt-tab").forEach((t) => {
          const active = t === tab;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-selected", String(active));
        });
        this.el.calibrationText.textContent = prompt.text;
        this.el.calibrationNote.textContent = prompt.note;
      });
    });

    this.el.btnCopyPrompt.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(this.el.calibrationText.textContent.trim());
        const prev = this.el.btnCopyPrompt.textContent;
        this.el.btnCopyPrompt.textContent = "Copied";
        setTimeout(() => {
          this.el.btnCopyPrompt.textContent = prev;
        }, 1400);
      } catch {
        this.el.btnCopyPrompt.textContent = "Select text";
      }
    });

    // Record & upload
    this.el.btnRecord.addEventListener("click", () => this.toggleRecording());
    this.el.fileUpload.addEventListener("change", (e) => this.handleFileInput(e));

    this.el.dropzone.addEventListener("click", (e) => {
      if (!this.isWorkerReady || this.isGenerating || this.isEncoding) {
        e.preventDefault();
        if (!this.isWorkerReady) {
          this.setCloneStatus("Voice engine is still loading — please wait a moment.", "");
        }
      }
    });

    this.el.dropzone.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (!this.isWorkerReady || this.isGenerating || this.isEncoding) return;
        this.el.fileUpload.click();
      }
    });

    this.el.dropzone.addEventListener("dragover", (e) => {
      e.preventDefault();
      if (this.isWorkerReady && !this.isGenerating && !this.isEncoding) {
        this.el.dropzone.classList.add("is-dragover");
      }
    });
    this.el.dropzone.addEventListener("dragleave", () => {
      this.el.dropzone.classList.remove("is-dragover");
    });
    this.el.dropzone.addEventListener("drop", async (e) => {
      e.preventDefault();
      this.el.dropzone.classList.remove("is-dragover");
      if (!this.isWorkerReady || this.isGenerating || this.isEncoding) return;
      const file = e.dataTransfer?.files?.[0];
      if (file) await this.ingestUploadedFile(file);
    });

    this.el.btnOpenSave.addEventListener("click", () => this.openSaveModal());

    // Script input & presets
    this.el.textInput.addEventListener("input", () => {
      this.updateScriptStats();
      this.syncButtons();
    });

    document.querySelectorAll(".preset-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        const text = SCRIPT_PRESETS[pill.dataset.preset];
        if (!text) return;
        this.el.textInput.value = text;
        this.updateScriptStats();
        this.syncButtons();
      });
    });

    // Voice & language controls
    this.el.voiceSelect.addEventListener("change", () => {
      if (this.isGenerating || !this.isWorkerReady) return;
      const voice = this.el.voiceSelect.value;
      if (voice === "custom" && !this.customVoiceLoaded) return;
      this.worker.postMessage({ type: "set_voice", data: { voiceName: voice } });
      this.activeVoice = voice;
      if (voice !== "custom") {
        this.activeSavedVoiceId = null;
      }
      this.updateActiveVoiceUI();
    });

    this.el.langSelect.addEventListener("change", () => {
      if (this.isGenerating || !this.isWorkerReady) return;
      this.setBanner("Switching language bundle…", "Downloading and loading ONNX models for the selected language.");
      this.worker.postMessage({ type: "set_language", data: { language: this.el.langSelect.value } });
      this.setBusyControls(true);
    });

    // Generate / Stop / Download
    this.el.btnGenerate.addEventListener("click", () => this.generate());
    this.el.btnStop.addEventListener("click", () => this.stop());
    this.el.btnDownload.addEventListener("click", () => this.downloadAudio());

    // Save modal
    this.el.saveCancel.addEventListener("click", () => this.closeSaveModal());
    this.el.saveConfirm.addEventListener("click", () => this.confirmSaveVoice());
    this.el.saveModal.addEventListener("click", (e) => {
      if (e.target === this.el.saveModal) this.closeSaveModal();
    });
    this.el.saveInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") this.confirmSaveVoice();
      if (e.key === "Escape") this.closeSaveModal();
    });
  }

  // ── Worker Initialization ──

  initWorker() {
    this.updateStatus("Initializing…", "loading");
    this.el.dropzone.classList.add("is-disabled");
    this.syncButtons();

    if (IS_IOS && typeof MainThreadWorkerShim !== "undefined") {
      this.worker = new MainThreadWorkerShim("./inference-worker.js");
    } else {
      this.worker = new Worker("./inference-worker.js?v=2.0.6");
    }

    this.worker.onmessage = (e) => this.handleWorkerMessage(e.data);
    if (this.worker._flushPendingOutbound) {
      this.worker._flushPendingOutbound();
    }
    this.worker.onerror = (e) => {
      console.error("Worker error:", e);
      this.updateStatus("Engine failed", "error");
      this.setBanner(
        "Voice engine failed to load",
        "Try refreshing the page or using a modern Chromium/Safari browser.",
        true
      );
    };
    this.worker.postMessage({ type: "load" });
  }

  handleWorkerMessage(msg) {
    switch (msg.type) {
      case "status":
        this.updateStatus(msg.status, msg.state);
        if (!this.isWorkerReady && msg.state === "loading") {
          this.el.engineBannerTitle.textContent = msg.status;
        }
        break;

      case "voices_loaded":
        this.builtinVoices = msg.voices || [];
        this.buildGallery(this.builtinVoices);
        this.populateVoices(this.builtinVoices, msg.defaultVoice);
        this.updateActiveVoiceUI();
        break;

      case "bundle_loaded":
        this.el.engineBanner.hidden = true;
        this.setBusyControls(false);
        this.syncButtons();
        break;

      case "loaded":
        this.isWorkerReady = true;
        this.el.engineBanner.hidden = true;
        this.el.dropzone.classList.remove("is-disabled");
        this.setBusyControls(false);
        this.syncButtons();
        break;

      case "voice_encoded": {
        this.isEncoding = false;
        this.customVoiceLoaded = true;
        this.addCustomToDropdown();
        this.el.voiceSelect.value = "custom";
        this.activeVoice = "custom";
        this.setCloneStatus(
          this.isLoadingSavedVoice ? "Saved voice ready ✓" : "Voice cloned & active ✓",
          "ready"
        );
        this.el.btnOpenSave.hidden = this.isLoadingSavedVoice;
        this.updateActiveVoiceUI();
        this.setBusyControls(false);
        this.syncButtons();

        if (!this.isLoadingSavedVoice) {
          this.activeSavedVoiceId = null;
          this.activeCustomLabel = "Cloned Voice";
          this.updateActiveVoiceUI();
          this.openSaveModal();
        }
        this.isLoadingSavedVoice = false;
        break;
      }

      case "voice_set":
        this.activeVoice = msg.voiceName;
        if (msg.voiceName !== "custom") {
          this.activeSavedVoiceId = null;
        }
        this.updateActiveVoiceUI();
        this.setBusyControls(false);
        this.syncButtons();
        break;

      case "audio_chunk":
        this.handleAudioChunk(msg.data, msg.metrics);
        break;

      case "stream_ended":
        this.handleStreamEnd();
        break;

      case "error":
        console.error("Worker reported error:", msg.error);
        this.isEncoding = false;
        this.isGenerating = false;
        this.updateStatus("Error", "error");
        if (!this.isWorkerReady) {
          this.setBanner("Could not load voice model", String(msg.error), true);
        } else {
          this.setCloneStatus(`Error: ${msg.error}`, "error");
          this.el.outputNote.textContent = `Generation error: ${msg.error}`;
        }
        this.setBusyControls(false);
        this.syncButtons();
        break;
    }
  }

  // ── Audio Context & Streaming Player ──

  async ensureAudioContext() {
    if (!this.audioContext) {
      if (/iPhone|iPad|iPod/.test(navigator.userAgent)) {
        try {
          const silence = new Audio(
            "data:audio/mp3;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU4Ljc2LjEwMAAAAAAAAAAAAAAA//tQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWGluZwAAAA8AAAACAAABhgC7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7//////////////////////////////////////////////////////////////////8AAAAATGF2YzU4LjEzAAAAAAAAAAAAAAAAJAAAAAAAAAAAAYYoRwLRAAAAAAAAAAAAAAAAAAAA//tQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWGluZwAAAA8AAAACAAABhgC7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7u7//////////////////////////////////////////////////////////////////8AAAAATGF2YzU4LjEzAAAAAAAAAAAAAAAAJAAAAAAAAAAAAYYoRwLRAAAAAAAAAAAAAAAAAAAA"
          );
          silence.volume = 0.01;
          await silence.play().catch(() => {});
          silence.pause();
          silence.remove();
        } catch {
          // Ignore unlock failure
        }
      }

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.audioContext = new AudioCtx({
        sampleRate: SAMPLE_RATE,
        latencyHint: "interactive",
      });
      this.player = new PCMPlayer(this.audioContext);
      this.player.addEventListener("audioEnded", () => {
        if (this.deferStreamEnd) {
          this.deferStreamEnd = false;
          clearTimeout(this.finalizeTimer);
          this.finalizePlayback();
        }
      });
    }

    if (this.audioContext.state === "suspended") {
      try {
        await this.audioContext.resume();
      } catch {
        // Autoplay policy may block playback in automated/muted tabs; WAV export still works.
      }
    }
  }

  // ── Voice Recording & Upload ──

  async toggleRecording() {
    if (this.mediaRecorder && this.mediaRecorder.state === "recording") {
      this.stopRecording();
      return;
    }
    if (!this.isWorkerReady || this.isGenerating || this.isEncoding) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
        },
      });
      this.micStream = stream;
      this.recordedChunks = [];
      this.recordingSeconds = 0;

      const mimeType = this.getSupportedMime();
      this.mediaRecorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      this.mediaRecorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) this.recordedChunks.push(e.data);
      };

      this.mediaRecorder.onstop = async () => {
        this.teardownMicMeter();
        if (this.micStream) {
          this.micStream.getTracks().forEach((t) => t.stop());
          this.micStream = null;
        }
        clearInterval(this.recordingTimer);
        this.el.recTimer.hidden = true;
        this.el.recordLabel.textContent = "Record Voice";
        this.el.btnRecord.classList.remove("is-recording");

        const blobType = this.mediaRecorder?.mimeType || "audio/webm";
        const blob = new Blob(this.recordedChunks, { type: blobType });
        if (blob.size === 0) {
          this.setCloneStatus("Recording was empty — try again.", "error");
          return;
        }
        await this.processVoiceClip(blob, "recorded clip");
      };

      this.startMicMeter(stream);
      this.mediaRecorder.start(100);
      this.el.btnRecord.classList.add("is-recording");
      this.el.recordLabel.textContent = "Stop Recording";
      this.el.recTimer.textContent = "0:00";
      this.el.recTimer.hidden = false;
      this.setCloneStatus("Recording… read the prompt naturally", "");

      this.recordingTimer = setInterval(() => {
        this.recordingSeconds += 1;
        const m = Math.floor(this.recordingSeconds / 60);
        const s = String(this.recordingSeconds % 60).padStart(2, "0");
        this.el.recTimer.textContent = `${m}:${s}`;
        if (this.recordingSeconds >= MAX_CLONE_SECONDS) {
          this.stopRecording();
        }
      }, 1000);
    } catch (err) {
      this.setCloneStatus(`Microphone unavailable: ${err.message}`, "error");
    }
  }

  stopRecording() {
    if (this.mediaRecorder && this.mediaRecorder.state === "recording") {
      this.mediaRecorder.stop();
    }
  }

  startMicMeter(stream) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.micMeterCtx = new AudioCtx();
      const source = this.micMeterCtx.createMediaStreamSource(stream);
      const analyser = this.micMeterCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);

      const update = () => {
        if (!this.micMeterCtx) return;
        analyser.getByteTimeDomainData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) {
          const v = (data[i] - 128) / 128;
          sum += v * v;
        }
        const rms = Math.sqrt(sum / data.length);
        const pct = Math.min(100, Math.round(rms * 320));
        this.el.micMeterFill.style.width = `${pct}%`;
        this.micMeterRaf = requestAnimationFrame(update);
      };
      update();
    } catch {
      // Meter is purely visual
    }
  }

  teardownMicMeter() {
    if (this.micMeterRaf) {
      cancelAnimationFrame(this.micMeterRaf);
      this.micMeterRaf = null;
    }
    if (this.micMeterCtx) {
      this.micMeterCtx.close().catch(() => {});
      this.micMeterCtx = null;
    }
    this.el.micMeterFill.style.width = "0%";
  }

  getSupportedMime() {
    const isSafari =
      /^((?!chrome|android).)*safari/i.test(navigator.userAgent) || IS_IOS;
    const candidates = isSafari
      ? ["audio/mp4", "audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus"]
      : ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"];
    for (const mime of candidates) {
      if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(mime)) {
        return mime;
      }
    }
    return "";
  }

  async handleFileInput(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!this.isWorkerReady) {
      this.setCloneStatus("Voice engine is still loading — please wait a moment.", "");
      return;
    }
    await this.ingestUploadedFile(file);
  }

  async ingestUploadedFile(file) {
    this.setCloneStatus(`Reading ${file.name}…`, "");
    await this.processVoiceClip(file, file.name);
  }

  async processVoiceClip(blob, label) {
    this.isEncoding = true;
    this.setBusyControls(true);
    this.el.cloneNote.hidden = true;
    this.el.btnOpenSave.hidden = true;

    try {
      await this.ensureAudioContext();
      this.setCloneStatus(`Decoding ${label}…`, "");
      const arrayBuffer = await blob.arrayBuffer();
      const audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer.slice(0));

      // Resample to 24kHz mono cleanly (also handles stereo -> mono downmix)
      const targetFrames = Math.max(1, Math.ceil(audioBuffer.duration * SAMPLE_RATE));
      let pcmMono;
      if (audioBuffer.sampleRate !== SAMPLE_RATE || audioBuffer.numberOfChannels > 1) {
        const offline = new OfflineAudioContext(1, targetFrames, SAMPLE_RATE);
        const src = offline.createBufferSource();
        src.buffer = audioBuffer;
        src.connect(offline.destination);
        src.start();
        const rendered = await offline.startRendering();
        pcmMono = rendered.getChannelData(0);
      } else {
        pcmMono = audioBuffer.getChannelData(0);
      }

      const maxSamples = SAMPLE_RATE * MAX_CLONE_SECONDS;
      const originalDuration = pcmMono.length / SAMPLE_RATE;
      const clipped =
        pcmMono.length > maxSamples ? pcmMono.slice(0, maxSamples) : new Float32Array(pcmMono);

      if (originalDuration > MAX_CLONE_SECONDS + 0.25) {
        this.el.cloneNote.textContent = `Clip was ${originalDuration.toFixed(1)}s — trimmed to the first ${MAX_CLONE_SECONDS}s for clean, fast browser cloning.`;
        this.el.cloneNote.hidden = false;
      } else if (originalDuration < 3) {
        this.el.cloneNote.textContent = `Short clip (${originalDuration.toFixed(1)}s) — 8–20 seconds of clear speech gives the best likeness.`;
        this.el.cloneNote.hidden = false;
      }

      // Show reference clip preview
      if (this.refAudioUrl) URL.revokeObjectURL(this.refAudioUrl);
      this.refAudioUrl = URL.createObjectURL(blob);
      this.el.refAudio.src = this.refAudioUrl;
      this.el.refPreview.hidden = false;

      // Save copy for IndexedDB persistence
      this.lastClonedPCM = new Float32Array(clipped);
      this.isLoadingSavedVoice = false;

      this.setCloneStatus("Extracting voice embedding…", "");
      this.worker.postMessage({ type: "encode_voice", data: { audio: clipped } }, [clipped.buffer]);
    } catch (err) {
      this.isEncoding = false;
      this.setCloneStatus(`Could not read audio clip: ${err.message}`, "error");
      this.setBusyControls(false);
      this.syncButtons();
    }
  }

  // ── IndexedDB Voice Storage ──

  openDB() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: "id", autoIncrement: true });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async saveVoice(name) {
    if (!this.lastClonedPCM) return null;
    const db = await this.openDB();
    const tx = db.transaction(STORE_NAME, "readwrite");
    const addReq = tx.objectStore(STORE_NAME).add({
      name,
      pcm: this.lastClonedPCM,
      duration: (this.lastClonedPCM.length / SAMPLE_RATE).toFixed(1),
      date: new Date().toISOString(),
    });
    const newId = await new Promise((resolve, reject) => {
      addReq.onsuccess = () => resolve(addReq.result);
      tx.onerror = () => reject(tx.error);
    });
    db.close();
    this.activeSavedVoiceId = newId;
    this.activeCustomLabel = name;
    this.el.btnOpenSave.hidden = true;
    await this.loadSavedVoices();
    this.updateActiveVoiceUI();
    return newId;
  }

  async deleteSavedVoice(id) {
    const db = await this.openDB();
    const tx = db.transaction(STORE_NAME, "readwrite");
    tx.objectStore(STORE_NAME).delete(id);
    await new Promise((resolve, reject) => {
      tx.oncomplete = resolve;
      tx.onerror = reject;
    });
    db.close();
    if (this.activeSavedVoiceId === id) {
      this.activeSavedVoiceId = null;
      this.activeCustomLabel = "Cloned Voice";
      this.updateActiveVoiceUI();
    }
    this.loadSavedVoices();
  }

  async loadSavedVoices() {
    try {
      const db = await this.openDB();
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => {
        const voices = req.result || [];
        db.close();
        this.renderSavedVoices(voices);
      };
    } catch {
      // IndexedDB unavailable (private mode, etc.)
    }
  }

  renderSavedVoices(voices) {
    this.el.savedVoicesList.innerHTML = "";
    if (!voices.length) {
      this.el.savedVoicesList.appendChild(this.el.savedEmpty);
      this.el.savedEmpty.hidden = false;
      return;
    }

    for (const v of voices) {
      const item = document.createElement("div");
      item.className = "saved-item";
      item.dataset.id = String(v.id);
      if (v.id === this.activeSavedVoiceId) item.classList.add("is-active");

      const dateStr = new Date(v.date).toLocaleDateString();
      item.innerHTML = `
        <div class="saved-item__dot"></div>
        <div class="saved-item__info">
          <div class="saved-item__name">${this.escapeHtml(v.name)}</div>
          <div class="saved-item__meta">${this.escapeHtml(String(v.duration))}s · ${this.escapeHtml(dateStr)}</div>
        </div>
        <button type="button" class="saved-item__delete" title="Delete saved voice" aria-label="Delete ${this.escapeHtml(v.name)}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      `;

      item.addEventListener("click", (e) => {
        if (e.target.closest(".saved-item__delete")) return;
        this.loadSavedVoice(v);
      });

      item.querySelector(".saved-item__delete").addEventListener("click", (e) => {
        e.stopPropagation();
        this.deleteSavedVoice(v.id);
      });

      this.el.savedVoicesList.appendChild(item);
    }
  }

  loadSavedVoice(voice) {
    if (!this.isWorkerReady || this.isGenerating || this.isEncoding) return;
    this.isEncoding = true;
    this.isLoadingSavedVoice = true;
    this.activeSavedVoiceId = voice.id;
    this.activeCustomLabel = voice.name;
    this.setBusyControls(true);
    this.setCloneStatus(`Loading "${voice.name}"…`, "");
    this.el.cloneNote.hidden = true;
    this.el.btnOpenSave.hidden = true;
    this.lastClonedPCM = new Float32Array(voice.pcm);
    const copy = new Float32Array(voice.pcm);
    this.worker.postMessage({ type: "encode_voice", data: { audio: copy } }, [copy.buffer]);
  }

  openSaveModal() {
    this.el.saveModal.hidden = false;
    this.el.saveInput.value = "";
    setTimeout(() => this.el.saveInput.focus(), 60);
  }

  closeSaveModal() {
    this.el.saveModal.hidden = true;
  }

  async confirmSaveVoice() {
    const name = this.el.saveInput.value.trim() || "My Cloned Voice";
    await this.saveVoice(name);
    this.closeSaveModal();
  }

  // ── Built-in Demo Gallery ──

  buildGallery(voices) {
    this.el.voiceGallery.innerHTML = "";
    for (const v of voices) {
      const persona = VOICE_PERSONAS[v];
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "voice-card";
      btn.dataset.voice = v;
      btn.innerHTML = `
        <div class="voice-card__name">${this.escapeHtml(persona ? persona.label : v.charAt(0).toUpperCase() + v.slice(1))}</div>
        <div class="voice-card__desc">${this.escapeHtml(persona ? persona.desc : "Built-in voice")}</div>
      `;
      btn.addEventListener("click", () => {
        if (!this.isWorkerReady || this.isGenerating || this.isEncoding) return;
        this.activeVoice = v;
        this.activeSavedVoiceId = null;
        this.el.voiceSelect.value = v;
        this.worker.postMessage({ type: "set_voice", data: { voiceName: v } });
        this.updateActiveVoiceUI();
      });
      this.el.voiceGallery.appendChild(btn);
    }
  }

  populateVoices(voices, defaultVoice) {
    this.el.voiceSelect.innerHTML = "";
    if (this.customVoiceLoaded) {
      const opt = document.createElement("option");
      opt.value = "custom";
      opt.textContent = `★ ${this.activeCustomLabel}`;
      this.el.voiceSelect.appendChild(opt);
    }
    for (const v of voices) {
      const opt = document.createElement("option");
      opt.value = v;
      const persona = VOICE_PERSONAS[v];
      opt.textContent = persona ? `${persona.label} — ${persona.desc}` : v.charAt(0).toUpperCase() + v.slice(1);
      this.el.voiceSelect.appendChild(opt);
    }
    this.activeVoice = this.customVoiceLoaded ? "custom" : defaultVoice || voices[0] || "alba";
    this.el.voiceSelect.value = this.activeVoice;
  }

  addCustomToDropdown() {
    let opt = [...this.el.voiceSelect.options].find((o) => o.value === "custom");
    if (!opt) {
      opt = document.createElement("option");
      opt.value = "custom";
      this.el.voiceSelect.prepend(opt);
    }
    opt.textContent = `★ ${this.activeCustomLabel}`;
  }

  updateActiveVoiceUI() {
    const isCustom = this.activeVoice === "custom";
    this.el.activeVoiceChip.classList.toggle("is-custom", isCustom);
    if (isCustom) {
      this.addCustomToDropdown();
      this.el.activeVoiceLabel.textContent = `Cloned: ${this.activeCustomLabel}`;
    } else {
      const persona = VOICE_PERSONAS[this.activeVoice];
      const name = persona
        ? persona.label
        : this.activeVoice.charAt(0).toUpperCase() + this.activeVoice.slice(1);
      this.el.activeVoiceLabel.textContent = `Demo: ${name}`;
    }

    this.el.voiceGallery.querySelectorAll(".voice-card").forEach((card) => {
      card.classList.toggle("is-active", card.dataset.voice === this.activeVoice);
    });
    this.el.savedVoicesList.querySelectorAll(".saved-item").forEach((item) => {
      item.classList.toggle(
        "is-active",
        this.activeVoice === "custom" && Number(item.dataset.id) === this.activeSavedVoiceId
      );
    });
  }

  // ── Generation & WAV Export ──

  async generate() {
    if (!this.isWorkerReady || this.isGenerating || this.isEncoding) return;
    const text = this.el.textInput.value.trim();
    if (!text) return;

    await this.ensureAudioContext();
    if (this.player?.initPromise) {
      await this.player.initPromise;
    }

    this.isGenerating = true;
    this.generationStartTime = performance.now();
    this.currentChunks = [];
    this.rtfMovingAvg = 0;
    this.deferStreamEnd = false;
    clearTimeout(this.finalizeTimer);

    if (this.lastAudioUrl) {
      URL.revokeObjectURL(this.lastAudioUrl);
      this.lastAudioUrl = null;
    }

    this.el.outputPlayer.hidden = true;
    this.el.outputAudio.removeAttribute("src");
    this.el.btnDownload.disabled = true;
    this.el.statTTFB.textContent = "—";
    this.el.statRTFx.textContent = "—";
    this.el.statDuration.textContent = "—";
    this.el.outputNote.textContent = "Synthesizing speech in your browser…";
    this.el.waveformPlaceholder.hidden = true;

    this.player.reset();
    this.el.btnGenerate.classList.add("is-loading");
    this.el.btnGenerate.disabled = true;
    this.el.btnGenerate.querySelector(".btn-text").textContent = "Generating…";
    this.el.btnStop.hidden = false;
    this.el.btnRecord.disabled = true;
    this.el.dropzone.classList.add("is-disabled");

    const voice = this.el.voiceSelect.value || this.activeVoice;
    this.worker.postMessage({ type: "generate", data: { text, voice } });
  }

  stop() {
    this.isGenerating = false;
    clearTimeout(this.finalizeTimer);
    this.worker.postMessage({ type: "stop" });
    this.player?.reset();
    this.buildDownloadBlob();
    this.setBusyControls(false);
    this.syncButtons();
  }

  handleAudioChunk(data, metrics) {
    if (!this.isGenerating) return;
    const pcm = new Float32Array(data);
    this.currentChunks.push(pcm);
    this.player?.playAudio(pcm);

    if (metrics?.isFirst) {
      const ttfbMs = Math.round(performance.now() - this.generationStartTime);
      this.el.statTTFB.textContent = `${ttfbMs}ms`;
    }

    if (metrics?.genTimeSec > 0 && metrics?.chunkDuration > 0 && !metrics?.isSilence) {
      const rtf = metrics.chunkDuration / metrics.genTimeSec;
      this.rtfMovingAvg = this.rtfMovingAvg === 0 ? rtf : this.rtfMovingAvg * 0.7 + rtf * 0.3;
      this.el.statRTFx.textContent = `${this.rtfMovingAvg.toFixed(1)}x`;
    }
  }

  handleStreamEnd() {
    this.isGenerating = false;
    this.buildDownloadBlob();

    const isRunning = this.audioContext && this.audioContext.state === "running";
    const status = this.player?.getPlaybackStatus();
    if (isRunning && status && status.worklet.bufferLevelSamples > 0) {
      this.player.notifyStreamEnded();
      this.deferStreamEnd = true;
      // Guarantee UI finalizes even if worklet completion event doesn't fire
      const waitMs = Math.min(3500, Math.max(800, Math.round(status.worklet.bufferLevelMs) + 400));
      this.finalizeTimer = setTimeout(() => {
        if (this.deferStreamEnd) {
          this.deferStreamEnd = false;
          this.finalizePlayback();
        }
      }, waitMs);
    } else {
      this.finalizePlayback();
    }
  }

  finalizePlayback() {
    this.setBusyControls(false);
    this.syncButtons();
  }

  buildDownloadBlob() {
    if (this.currentChunks.length === 0) return;
    const totalSamples = this.currentChunks.reduce((sum, c) => sum + c.length, 0);
    const merged = new Float32Array(totalSamples);
    let offset = 0;
    for (const chunk of this.currentChunks) {
      merged.set(chunk, offset);
      offset += chunk.length;
    }

    const durationSec = merged.length / SAMPLE_RATE;
    const wavBuffer = this.float32ToWav(merged, SAMPLE_RATE);
    if (this.lastAudioUrl) URL.revokeObjectURL(this.lastAudioUrl);
    this.lastAudioUrl = URL.createObjectURL(new Blob([wavBuffer], { type: "audio/wav" }));

    this.el.outputAudio.src = this.lastAudioUrl;
    this.el.outputPlayer.hidden = false;
    this.el.btnDownload.disabled = false;
    this.el.statDuration.textContent = `${durationSec.toFixed(1)}s`;
    this.el.outputNote.textContent = `Ready · ${durationSec.toFixed(1)}s · 24 kHz 16-bit mono WAV`;
  }

  downloadAudio() {
    if (!this.lastAudioUrl) return;
    const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const a = document.createElement("a");
    a.href = this.lastAudioUrl;
    a.download = `charity-voiceover-${stamp}.wav`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  float32ToWav(samples, sampleRate) {
    const buffer = new ArrayBuffer(44 + samples.length * 2);
    const view = new DataView(buffer);
    const writeStr = (offset, str) => {
      for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
    };
    writeStr(0, "RIFF");
    view.setUint32(4, 36 + samples.length * 2, true);
    writeStr(8, "WAVE");
    writeStr(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, "data");
    view.setUint32(40, samples.length * 2, true);
    for (let i = 0; i < samples.length; i++) {
      const s = Math.max(-1, Math.min(1, samples[i]));
      view.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    }
    return buffer;
  }

  // ── UI Helpers ──

  updateScriptStats() {
    const text = this.el.textInput.value.trim();
    const words = text ? text.split(/\s+/).length : 0;
    const estSec = words ? Math.max(1, Math.round((words / 145) * 60)) : 0;
    this.el.charCount.textContent = String(this.el.textInput.value.length);
    this.el.wordCount.textContent = String(words);
    this.el.estDuration.textContent = `~${estSec}s`;
  }

  setBusyControls(busy) {
    const disabled = busy || !this.isWorkerReady;
    this.el.btnRecord.disabled = disabled;
    this.el.voiceSelect.disabled = disabled;
    this.el.langSelect.disabled = disabled;
    this.el.dropzone.classList.toggle("is-disabled", disabled);
    this.el.voiceGallery.classList.toggle("is-disabled", disabled);
    if (!busy && !this.isGenerating) {
      this.el.btnStop.hidden = true;
      this.el.btnGenerate.classList.remove("is-loading");
      this.el.btnGenerate.querySelector(".btn-text").textContent = "Generate Voice-Over";
    }
  }

  syncButtons() {
    const hasScript = this.el.textInput.value.trim().length > 0;
    this.el.btnGenerate.disabled =
      !this.isWorkerReady || this.isGenerating || this.isEncoding || !hasScript;
  }

  updateStatus(text, state) {
    this.el.statusText.textContent = text;
    this.el.statusDot.className = "status-pill__dot";
    if (state === "idle") this.el.statusDot.classList.add("is-ready");
    else if (state === "running" || state === "loading") this.el.statusDot.classList.add("is-loading");
    else if (state === "error") this.el.statusDot.classList.add("is-error");
  }

  setBanner(title, detail, isError = false) {
    this.el.engineBanner.hidden = false;
    this.el.engineBanner.classList.toggle("is-error", isError);
    this.el.engineBannerTitle.textContent = title;
    this.el.engineBannerDetail.textContent = detail;
  }

  setCloneStatus(text, state) {
    this.el.cloneFeedback.hidden = false;
    this.el.cloneStatus.textContent = text;
    this.el.cloneStatus.className = "clone-status";
    if (state === "ready") this.el.cloneStatus.classList.add("is-ready");
    else if (state === "error") this.el.cloneStatus.classList.add("is-error");
  }

  escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }

  // ── Waveform Canvas ──

  setupWaveform() {
    const canvas = this.el.waveform;
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      requestAnimationFrame(draw);
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      if (!w || !h) return;
      ctx.clearRect(0, 0, w, h);

      // Subtle center baseline
      ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();

      if (!this.player?.analyser || !this.audioContext) return;

      const data = this.player.getTimeDomainData();
      const grad = ctx.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, "rgba(245, 196, 0, 0.2)");
      grad.addColorStop(0.5, "rgba(245, 196, 0, 0.92)");
      grad.addColorStop(1, "rgba(245, 196, 0, 0.2)");

      ctx.lineWidth = 1.8;
      ctx.strokeStyle = grad;
      ctx.beginPath();
      const slice = w / data.length;
      let x = 0;
      for (let i = 0; i < data.length; i++) {
        const y = (data[i] / 128.0) * (h / 2);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
        x += slice;
      }
      ctx.stroke();
    };
    draw();
  }
}

new VoiceStudio();
