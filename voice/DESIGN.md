# Voice Studio — Design System

Harmonized with `muhammadhurzuk.github.io/tokens.css` (matte dark benchtop audio console aesthetic) and purpose-built for a calm, trustworthy charity fundraising voice-over workflow.

## Color Palette

| Role | Token | Value | Usage |
| --- | --- | --- | --- |
| Canvas | `--bg-canvas` | `#050608` | Page background with subtle radial ambient glow |
| Surface | `--bg-surface` | `#0B0E13` | Primary Step 1 & Step 2 cards, header backdrop |
| Elevated | `--bg-surface-elevated` | `#11161F` | Calibration box, text area, voice cards, audio deck |
| Hairline | `--border-hairline` | `rgba(255, 255, 255, 0.09)` | Crisp 1px instrument borders |
| Strong Border | `--border-strong` | `rgba(255, 255, 255, 0.22)` | Hover and focus borders |
| Ink Primary | `--text-primary` | `#EAECEF` | Headings, scripts, active labels |
| Ink Secondary | `--text-secondary` | `#838C9A` | Helper copy, descriptions |
| Ink Muted | `--text-muted` | `#566070` | Step labels, timestamps, footer metadata |
| Studio Amber | `--accent-amber` | `#F5C400` | Primary CTAs, active step indicator, waveform trace |
| Amber Ink | `--accent-amber-ink` | `#050608` | High-contrast label text on amber CTAs |
| Live Green | `--trace-green` | `#22D36B` | Ready engine indicator, cloned voice confirmation |
| Record Red | `--trace-red` | `#FF3B30` | Active microphone recording state & pulsing dot |
| Telemetry Blue | `--trace-blue` | `#2D8CFF` | Model loading indicator, download telemetry |

## Typography

- **Display:** `Instrument Serif` (loaded from Google Fonts, fallback `Georgia, serif`) — warm editorial character for the studio title and step headings.
- **UI & Scripts:** `Inter` (400, 500, 600; fallback system sans) — clean, high-legibility controls and read-aloud fundraising copy.
- **Monospace:** `JetBrains Mono` (400, 500; fallback `ui-monospace, monospace`) — step tags, timers, TTFB/RTFx readouts, character/duration counts.

## Layout & Spacing

- Max content width: `1200px`, generous horizontal padding (`24px` desktop, `16px` mobile).
- Top sticky bar: studio brand, engine status pill, privacy badge, back-link to `../`.
- Progress banner directly under header only while models are downloading/initializing (auto-collapses cleanly when ready, stays visible on errors).
- Main workspace: 2-column CSS grid (`minmax(0, 1fr) minmax(0, 1.08fr)`) on viewports `>= 960px`, stacking to single column below `960px` with zero horizontal overflow.
- Radii: `14px` outer studio cards, `10px` inner wells, `8px` inputs/buttons, `999px` status pills.
- Motion: subtle pulse on live recording/loading dots, smooth border/background hover transitions, respects `prefers-reduced-motion`.
