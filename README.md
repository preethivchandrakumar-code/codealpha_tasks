# Lumière Gallery

A responsive, editorial photography gallery built with semantic HTML5, modern CSS3, and vanilla JavaScript.

## Features

- **Responsive CSS Grid Layout**
  - **Desktop (`> 960px`):** 3-column grid
  - **Tablet (`<= 960px`):** 2-column grid
  - **Mobile (`<= 640px`):** Single-column layout with always-visible card overlays for touch devices
- **Hover Effects & Smooth Transitions**
  - Staggered card entrance animations (`cardIn`)
  - Smooth image scale (`1.07`) and elevated card border highlight on hover/focus
  - Animated gradient overlay revealing category badge, expand icon, title, and location
  - Respects `prefers-reduced-motion: reduce`
- **Lightbox Navigation**
  - Previous / Next navigation buttons with seamless wrap-around
  - Interactive thumbnail strip synced to the active photo
  - Keyboard shortcuts: `ArrowLeft` (Previous), `ArrowRight` (Next), and `Escape` (Close)
  - Touch swipe support (`touchstart` / `touchend`) on mobile screens
  - Accessible modal attributes (`role="dialog"`, `aria-modal="true"`) and focus restoration
- **Category & Visual Tone Filters**
  - **Categories:** `All`, `Nature`, `Architecture`, and `Urban` with live item counts
  - **Tone Filters:** `Original`, `Noir`, `Warm Film`, `Vivid`, and `Cool Mist` applied via CSS filters across both the grid and lightbox

## Project Structure

```text
image-gallery/
├── index.html          # Gallery markup and lightbox modal structure
├── styles.css          # Responsive grid, hover effects, transitions, and tone filters
├── script.js           # Photo data, filtering logic, and lightbox navigation
├── README.md           # Project documentation
└── assets/             # Local curated photography assets
    ├── arch-atrium.jpg
    ├── arch-pavilion.jpg
    ├── nature-desert.jpg
    ├── nature-fjord.jpg
    ├── urban-bridge.jpg
    └── urban-tokyo.jpg
```

## Getting Started

No build step or package installation is required.

1. Open `index.html` directly in any modern web browser, or serve the folder with a static file server.
2. Click any category pill or tone filter to update the gallery view.
3. Click any image card—or the **Open Slideshow** button—to launch the lightbox view.

## Customization

To add or update photographs, edit the `PHOTOS` array in `script.js` and place your image files inside `assets/`:

```js
{
  id: "unique-id",
  src: "assets/your-image.jpg",
  title: "Photo Title",
  category: "Nature",
  location: "City, Country",
  camera: "35mm · f/8 · 1/125s",
  description: "Short editorial caption.",
  alt: "Descriptive alt text for accessibility"
}
```
