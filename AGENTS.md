# ERP-Learning agent instructions

## Continuous textbook tutoring
Whenever the user asks an ERP textbook-related learning question, answer it and update the matching section in this repository as part of the same task. Locate the source chapter and exact heading before editing. Do not require the user to repeat the request to save the explanation.

- Published source is docs/chapter-XX.html. Preserve original textbook wording, tables, images, equations, ordering and anchors.
- Put AI explanations in a reusable learning-note element at the relevant text or heading, with data-anchor and data-title. Use a small inline AI superscript; no global notes switch. Reuse or extend an existing note when the topic overlaps.
- For calculations, make a native JavaScript step-by-step demo by default: editable textbook inputs, symbolic formula, substituted numeric operands, intermediate result, explanation, one calculation per play click, previous step, complete calculation and reset. Highlight operands and result in tables or SVG where appropriate. Keep actual algorithms deterministic and test representative and boundary cases.
- Preserve modal overlay behavior: no document reflow or lost reading position; exactly one vertical scroll container inside the note, with locally scrollable wide tables.
- Use only native HTML/CSS/JS/Web Components/MathML/SVG; no CDN, dependency installation or build for deployment.
- Verify relevant changes and commit to main; check GitHub Actions and accurately report status. If access or verification is unavailable, say so.
- Do not alter unrelated textbook content or duplicate prior explanations.

## Documentation visual style
Follow DESIGN.md: Apple Developer Documentation-inspired restrained technical reading layout, system fonts, compact chapter tree, page-local outline on wide displays, inline AI markers. Preserve zero dependencies and existing functionality.

- For a precise phrase annotation, wrap the original phrase in a span with class ai-note-text immediately before its learning-note. Both the underlined phrase and AI superscript must open the same dialog. Do not change the original wording.
