---
"@abereghici/ui": patch
---

NumberField and Slider: Stop at the last step when `max` isn't on one, as the browser's own inputs do, and keep the decimals of very small steps.
