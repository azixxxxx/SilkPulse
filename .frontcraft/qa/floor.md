# Frontcraft Floor Manual Fallback

Date: 2027-01-01. Browser: Edge headless via DevTools Protocol. Viewports: 320, 768, 1440.

| Rule | Result | Evidence |
|---|---|---|
| TY-01 | PASS | Prose uses `max-inline-size: var(--measure)` with `--measure: 72ch`. |
| TY-03 | PASS | CDP audit reports minimum visible font size 15px. |
| TY-08 | PASS | Computed numeric cell style is `tabular-nums` with `text-align: end`. |
| TY-10 | PASS | Source links use underlined text plus an external-link icon. |
| LY-01 | PASS | Document scroll width equals viewport at 320, 768, and 1440; only the table reel scrolls internally. |
| LY-02 | PASS | Shell inline margin is `clamp(1rem, 5vw, 4rem)`. |
| LY-05 | PASS | No fixed layout width above 320px; the wide table is intrinsic content inside a reel. |
| LY-06 | PASS | CDP audit reports zero clipped visible elements; text-spacing stress also reports zero. |
| LY-10 | N/A | No images, video, or distorted media. |
| LY-11 | N/A | No images, video, or iframes requiring reserved dimensions. |
| LY-14 | PASS | Table reel has `tabIndex=0`, `role=region`, an accessible name, `overflow-x:auto`, and a styled visible scrollbar. |
| CO-04 | PASS | All planned text pairs pass WCAG and APCA in `.frontcraft/contrast.md`. |
| CO-05 | PASS | Control border and focus pairs pass 3:1 WCAG and APCA Lc 45 in `.frontcraft/contrast.md`. |
| CO-06 | PASS | No raw `#000`/`#fff` page pair; canvas is `#11171d` and primary text is `#edf2f7`. |
| CO-08 | PASS | N/A and coverage states use text plus icons, never hue alone. |
| CO-12 | PASS | APCA values use unmodified `apca-w3` 0.1.9. |
| ST-01 | PASS | Links define hover, active, and global focus-visible styles; no disabled controls exist. |
| ST-03 | N/A | No form fields. |
| ST-06 | N/A | No inputs, selects, or textareas. |
| MO-01 | PASS | Only link color feedback transitions; no keyboard or layout motion. |
| MO-04 | PASS | Transition property is color only; no `transition: all` or layout animation. |
| MO-05 | PASS | Reduced-motion media query sets link transition to none. |
| MO-07 | N/A | No hidden overlays. |
| MO-08 | N/A | No autoplay content. |
| AX-01 | PASS | Global `:focus-visible` uses a 2px focus outline with 2px offset; focus contrast is 9.05:1. |
| AX-02 | PASS | All interactive elements are native anchors with accessible names. |
| AX-03 | PASS | Source links and badges have a 24px minimum block size; no primary touch buttons exist. |
| AX-04 | PASS | Viewport meta allows zoom and sets no maximum scale. |
| AX-05 | PASS | Decorative Lucide SVGs use `aria-hidden="true"`. |
| AX-06 | PASS | CDP audit reports one `h1`, one `main`, sequential headings, and a table caption. |
| AX-08 | N/A | No dialog. |
| AX-09 | PASS | Root HTML language is `en`. |
| AX-10 | PASS | 320px reflow and injected text-spacing override produce zero page overflow and zero visible clipping. |
| CP-02 | PASS | Validation failure explains what failed, why rendering stopped, and how to regenerate. |
| CP-03 | PASS | No lorem ipsum, Acme, TODO, or placeholder claims. |
| CP-04 | PASS | Every metric links to its exact stored World Bank URL; 75 source links are rendered and schema-tested. |
