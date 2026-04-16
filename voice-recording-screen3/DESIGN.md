# Design System Strategy: The Curated Voyager

## 1. Overview & Creative North Star
The travel industry is saturated with "utility-first" grids that prioritize information density over emotional connection. This design system departs from the mechanical nature of traditional booking platforms to embrace **"The Digital Curator."** 

Our Creative North Star balances the authority of established travel legacy with the breathability of a high-end editorial magazine. We replace rigid, boxy layouts with **intentional asymmetry**, where high-quality photography breaks the container lines, and typography is treated as a design element rather than just a medium for data. By utilizing layered surfaces and generous negative space, we transform "booking a flight" into "beginning a journey."

---

## 2. Colors: Depth Over Definition
The palette is anchored by the deep, authoritative `primary` (#002155), but its sophistication comes from how it interacts with the layered neutrals.

### The "No-Line" Rule
To achieve a premium feel, **do not use 1px solid borders to define sections.** Borders create visual "noise" that clutters the user’s cognitive load. Instead:
- **Boundary by Tone:** Define a new section by shifting from `surface` (#f9f9f9) to `surface-container-low` (#f3f3f3). 
- **Surface Hierarchy:** Use the `surface-container` tiers to nest content. A search card should use `surface-container-lowest` (pure #ffffff) to "pop" against a `surface-container` (#eeeeee) background.

### The "Glass & Gradient" Rule
Standard flat colors feel static. To inject "soul":
- **Floating Elements:** Use Glassmorphism for overlays (e.g., image price tags). Apply `surface` at 80% opacity with a 16px backdrop-blur.
- **Vibrant Accents:** Use `tertiary_fixed_dim` (#ffba3f) for trust elements and `on_tertiary_container` (#d99600) for high-urgency alerts, creating a "sunset" warmth that complements the deep blue.

---

## 3. Typography: The Editorial Voice
We use **Be Vietnam Pro** to bridge the gap between technical legibility and stylistic character.

*   **Display & Headline (The Lead):** Use `display-md` and `headline-lg` for destination names. These should feel heavy and grounded, anchoring the page.
*   **Title (The Narrative):** `title-lg` and `title-md` are used for property names and section headers. They provide an authoritative, rhythmic pace to the scroll.
*   **Body & Label (The Details):** `body-md` is our workhorse for descriptions. We use `label-sm` in all-caps with 0.05em letter-spacing for "Verified Review" badges to create a sense of official documentation.

---

## 4. Elevation & Depth: Tonal Layering
Traditional drop shadows are often too harsh for a "clean" travel aesthetic. We move toward **Ambient Depth.**

*   **The Layering Principle:** Instead of shadows, use the "Stack."
    *   *Level 0:* `surface` (Main background)
    *   *Level 1:* `surface-container` (Sidebar/Content areas)
    *   *Level 2:* `surface-container-lowest` (Interactive Cards/Primary Inputs)
*   **Ambient Shadows:** Where a floating effect is vital (e.g., a "Select Room" sticky bar), use a shadow color derived from `on-surface` at 5% opacity with a 32px blur and 8px Y-offset.
*   **The "Ghost Border" Fallback:** If a container sits on an identical color background, use a 1px border with `outline-variant` (#c4c6d3) at **15% opacity**. It should be felt, not seen.

---

## 5. Key Components

### Buttons
*   **Primary:** Filled with `primary_container` (#003580). Use `rounded-full` (9999px) for the "Search" button to evoke friendly approachability. 
*   **Secondary:** Ghost style using `outline` token at 20% opacity. On hover, transition to a subtle `surface-container-high` fill.

### Cards & Lists
*   **The "No-Divider" Directive:** Forbid the use of `<hr>` or border-bottom lines between list items. Use 24px of vertical white space or a 4px `rounded-sm` tonal shift on the background to separate entries.
*   **Property Cards:** Use `rounded-md` (1.5rem) for image containers. The typography should overlap the image slightly in a floating glassmorphic tag to create a 3D layered effect.

### Special Trust & Urgency Tokens
*   **'Verified Review' Badge:** Use `secondary_container` (#d0d9fd) background with `on_secondary_fixed_variant` (#3d4663) text. Include a "Checkmark" icon from the high-quality set.
*   **'Awaiting Review' Urgency:** Use a subtle pulse animation on a `tertiary_fixed` (#ffdeae) container to draw the eye without the "alarmist" feel of error-red.

### Input Fields
*   Search inputs use `surface-container-lowest` and a soft `outline-variant` ghost border. The focus state should never be a harsh color shift, but rather a thickening of the ghost border and a shift to `primary` (#002155).

---

## 6. Do's and Don'ts

### Do
*   **Do** use asymmetrical margins. Allow images to bleed to one edge of the screen while text remains centered.
*   **Do** use `primary_fixed` (#d9e2ff) for subtle highlights in "Stay Details" to keep the UI feeling "cool" and airy.
*   **Do** prioritize high-quality iconography with a consistent 2px stroke weight to match the Be Vietnam Pro font weight.

### Don't
*   **Don't** use pure black (#000000) for text. Always use `on_surface` (#1a1c1c) to maintain a soft, premium contrast.
*   **Don't** use "Card-in-Card" layouts with borders. If nesting is required, the inner card must be defined by a tonal shift only.
*   **Don't** use standard red for "Urgency." The travel experience should feel stress-free; use our `tertiary` (amber/gold) scale to signal action-required states.