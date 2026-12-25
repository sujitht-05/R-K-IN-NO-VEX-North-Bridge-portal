# Northbridge Digital — Responsive Corporate Web Portal

A responsive, multi-page corporate web portal built with semantic **HTML5**, modern **CSS3** (Custom Properties, Flexbox, and CSS Grid), and dependency-free **vanilla JavaScript**, engineered against **WCAG 2.1 AA** accessibility guidelines.

> **Note:** All company profiles, metrics, client names, and contact endpoints in this repository are fictional demonstration content. Form submissions execute locally in the browser with no external data transmission.

---

## Project Structure

```text
northbridge-portal/
├── index.html                  # Home page (hero, trust strip, capabilities, carousel, metrics, quotes)
├── about.html                  # About page (story, operating principles, timeline, leadership spotlight)
├── services.html               # Services page (capabilities, delivery process, full FAQ accordion)
├── portfolio.html              # Portfolio page (category filters, 6 case studies, modal dialog)
├── contact.html                # Contact page (accessible inquiry form, offices, pre-engagement FAQ)
├── css/
│   └── styles.css              # Mobile-first design system, layout grids, components, print & reduced-motion
├── js/
│   └── main.js                 # Accessible vanilla JS components (drawer, carousel, accordion, filters, forms)
├── assets/
│   ├── favicon.svg             # Crisp inline-palette vector favicon
│   └── images/
│       ├── hero-office.jpg     # Optimized editorial hero image (1280×720, ~100 KB)
│       ├── slide-cloud.jpg     # Cloud case study photo (1280×720, ~129 KB)
│       ├── slide-fintech.jpg   # Fintech case study photo (1280×720, ~118 KB)
│       ├── slide-logistics.jpg # Logistics case study photo (1280×720, ~118 KB)
│       ├── case-healthcare.jpg # Healthcare UX case study photo (1280×720, ~117 KB)
│       ├── team-nadia.jpg      # Managing Partner portrait (800×1067, ~84 KB)
│       └── case-energy-grid.svg # Vector telemetry schematic for energy case study
└── README.md
```

---

## Key Features & Interactive Components

1. **Multi-Page Semantic HTML5 Architecture**
   - Five linked pages (`Home`, `About`, `Services`, `Portfolio`, `Contact`) sharing consistent landmarks (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<aside>`, `<footer>`).
   - Breadcrumb navigation on interior pages, `aria-current="page"` active links, and a keyboard-accessible skip-to-content link.
   - Works identically over both `http://` and direct `file://` preview (uses deferred classic script rather than CORS-restricted ES modules).

2. **Accessible Navigation Drawer (`initDrawer`)**
   - Responsive off-canvas drawer below `1024px` with backdrop overlay.
   - Implements full keyboard **focus trapping** (`Tab` / `Shift+Tab`), `Escape` close with focus restoration, `aria-expanded` / `aria-hidden` / `inert` state management, body scroll locking, and automatic close on desktop resize.

3. **Interactive Image Slider / Carousel (`initCarousels`)**
   - Featured on `index.html` with 4 enterprise case study slides.
   - Previous/Next controls, pagination dot tabs (`role="tablist"`), slide counter (`1 / 4`), touch/pointer swipe gestures, and keyboard navigation (`ArrowLeft`, `ArrowRight`, `Home`, `End`).
   - Includes a visible **Pause / Play** button (WCAG 2.2.2), pauses automatically on hover/focus/hidden tab, respects `prefers-reduced-motion: reduce`, marks off-screen slides `inert`, and announces manual changes via `aria-live="polite"`.

4. **Interactive FAQ Accordion (`initAccordions`)**
   - Comprehensive 6-question accordion on `services.html` (with **Expand all / Collapse all** toggle) and a compact 3-question accordion on `contact.html`.
   - Uses semantic `<button aria-expanded aria-controls>` inside headings, smooth CSS `grid-template-rows` animation, `inert` collapsed panels, and `ArrowUp` / `ArrowDown` / `Home` / `End` trigger navigation.

5. **Portfolio Category Filters & Case Study Modal (`initPortfolio`)**
   - Accessible filter buttons (`All`, `Cloud & Data`, `Product Engineering`, `Strategy & UX`) with `aria-pressed` states and live result count announcements (`aria-live="polite"`).
   - Native `<dialog>` case study modal with focus management, backdrop/Escape close, challenge/solution brief, and measurable outcome strip.

6. **Accessible Contact Form & Toast Notifications (`initContactForm`, `initNewsletter`)**
   - `<form novalidate>` with explicit `<label>` associations, `<fieldset>`/`<legend>` radio grouping, required indicators, live character counter (`0 / 1200`), and blur/submit client-side validation.
   - Displays both inline field errors (`aria-invalid="true"` + `aria-describedby`) and a focusable **Error Summary** alert box (`role="alert"`) with jump links to every invalid field.
   - On valid submit: simulated async send guard, persistent **Success Confirmation Banner** (`role="status"`), and dismissible **Toast Notification**.
   - Footer newsletter signup includes matching inline validation and confirmation feedback.

---

## Responsive Design Breakpoints (Mobile-First)

Base styles target narrow mobile screens (`360px–639px`) with single-column flow and touch targets >= `44px × 44px`, progressively enhanced via `min-width` media queries:

| Breakpoint | Range | Key Layout Adjustments |
| --- | --- | --- |
| **Mobile** (base) | `< 640px` | Single-column grids, stacked footer, off-canvas nav drawer, stacked carousel content |
| **Large Mobile / Phablet** | `≥ 640px` | 2-column form/card grids, horizontal newsletter row, expanded card padding |
| **Tablet** | `≥ 768px` | 4-column impact metrics, 2-column process/footer grids, split section headers |
| **Desktop** | `≥ 1024px` | Inline desktop navigation bar, split hero layout, 3-column card/portfolio grids, side-by-side carousel & contact layout, 4-column footer |

---

## WCAG 2.1 AA Accessibility Checklist

- **Contrast**: Verified programmatically across 18 pairings — primary body ink (`#2d3a4b` on `#ffffff`: **11.55:1**), muted text (`#526071` on `#ffffff`: **6.42:1**), brand primary (`#0f4c5c` on `#ffffff`: **9.51:1**), accent eyebrow (`#b85d19` on `#ffffff`: **4.55:1**), dark-band muted ink (`#cbd5e1` on `#0b192c`: **11.89:1**), dark-band amber accent (`#f0a15e` on `#0b192c`: **8.38:1**).
- **Keyboard Operability**: Complete navigation across header, drawer, carousel, accordions, portfolio filters, dialog, and forms using keyboard alone with high-visibility `3px` `:focus-visible` outlines.
- **ARIA & Semantics**: Single `<h1>` per page, sequential heading hierarchy, proper `<label>`/`id`/`aria-describedby` bindings, `inert` hidden panels, and polite/assertive live regions.
- **Motion & Preferences**: Honors `@media (prefers-reduced-motion: reduce)` in both CSS and JS (disables transitions and defaults carousel auto-play to paused).
- **Media & Zoom**: Explicit `width`/`height` attributes prevent layout shift (CLS), descriptive `alt` text on every meaningful image, decorative SVGs marked `aria-hidden="true"`, and clean reflow at 200% zoom.
- **Print Styles**: Dedicated `@media print` rules hide interactive chrome and prevent awkward card splits.

---

## Asset Optimization

All photography was resized to appropriate display dimensions (`1280×720` for 16:9 banners/cards, `800×1067` for the executive portrait) and JPEG-compressed (~82–84% quality), cutting total image payload by over **80%**:

| Asset | Dimensions | Original | Optimized | Reduction |
| --- | --- | ---: | ---: | ---: |
| `hero-office.jpg` | `1280×720` | 581.8 KB | **99.9 KB** | 83% |
| `slide-cloud.jpg` | `1280×720` | 652.2 KB | **129.2 KB** | 80% |
| `slide-fintech.jpg` | `1280×720` | 638.4 KB | **117.5 KB** | 82% |
| `slide-logistics.jpg` | `1280×720` | 644.5 KB | **118.3 KB** | 82% |
| `case-healthcare.jpg` | `1280×720` | 614.6 KB | **116.9 KB** | 81% |
| `team-nadia.jpg` | `800×1067` | 537.8 KB | **83.5 KB** | 84% |

Below-the-fold images use native `loading="lazy"`, while the primary hero image uses `fetchpriority="high"` to optimize Largest Contentful Paint (LCP).

---

## Running Locally

No build step or package manager is required.

### Option 1: Python local server (recommended)
```bash
cd northbridge-portal
python -m http.server 8080
```
Then open `http://localhost:8080` in your browser.

### Option 2: Direct file open
Double-click `index.html` to open directly in any modern browser.

---

## Verification Summary

- Static audit verified zero broken local links or missing image assets across all 5 HTML pages.
- HTML accessibility audit verified single `<h1>`, skip-link target, valid `<label>` bindings, `aria-controls` targets, and `alt` attributes on every page.
- WCAG 2.1 AA contrast ratios calculated programmatically across light and dark surfaces.
- Live browser verification performed across mobile (`390×844`), tablet (`768×1024`), and desktop (`1280×800`) viewports covering navigation drawer, image carousel, FAQ accordion, portfolio filters/modal, and contact form validation.
