# ERP Learning UI specification

Reference: Apple Developer Documentation (https://developer.apple.com/documentation/swiftui). This is an independently implemented documentation-style reader, not a copy of Apple branding or source code.

- Flat, quiet navigation, compact 52px header, fixed 288px chapter tree, centered 820px maximum reading measure.
- On desktop from 1280px, show a local page outline at right. On smaller screens hide that secondary navigation; below 781px use an accessible left drawer.
- System typography, restrained blue links, neutral background, thin dividers, small corner radii. Respect OS light/dark theme and reduced motion.
- Text headings and actual content lead the design. No marketing hero, gradients, decorative cards or extra UI bars.
- Inline AI superscript opens the right-side modal without reflow; one vertical scrolling region; wide tables scroll horizontally. Preserve all textbook data and step-by-step demos.
- All presentation and interaction remain native HTML, CSS, JavaScript, MathML, SVG and Web Components. No external asset or build dependency.

- Underline annotated source text with a restrained blue line. Both the text and AI superscript open the same dialog; preserve source text selection and keyboard access.
