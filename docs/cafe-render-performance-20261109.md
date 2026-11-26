# Tea room rendering optimization — 2026-11-09

Removed the full-world SVG fractal-noise paper filter and scroll-dependent backdrop blurs. Memoized per-player companion art so movement/chat clock renders do not rebuild every character SVG. The local pet now uses transform positioning rather than left/top writes per animation frame. Board aspect ratio is 10:7; cqw offsets use x and y*0.7. Seated placement retains existing left/top rules. Camera batches scroll coordinate reads and writes and avoids minimap updates when hidden.

Demo measurement (headless Chromium, 1280x900, three synthetic players, ArrowRight held for 3.5 seconds): main-thread TaskDuration 3.381s before / 2.759s after (~18% lower). A single diagnostic comparison, not a guaranteed FPS or latency improvement on user devices. LayoutDuration 0.062s / 0.094s; style duration 0.029s / 0.138s, so no claim that all rendering metrics improved. Remaining rendering work warrants follow-up if users still see frame drops.

Demo browser checks: local pet remains visible during movement/camera follow, transform positioning applied, mobile width fits, no JS errors. No production users, purchases or gifts used for validation. Build passes. Production not changed by this work.

Production update: deployed on 10 November 2026; see [release record](chat-rank-production-20261110.md).
