---
name: Lumina Noir
colors:
  surface: '#121415'
  surface-dim: '#121415'
  surface-bright: '#38393a'
  surface-container-lowest: '#0c0e0f'
  surface-container-low: '#1a1c1d'
  surface-container: '#1e2021'
  surface-container-high: '#282a2b'
  surface-container-highest: '#333536'
  on-surface: '#e2e2e3'
  on-surface-variant: '#c8c5cd'
  inverse-surface: '#e2e2e3'
  inverse-on-surface: '#2f3132'
  outline: '#928f97'
  outline-variant: '#47464d'
  surface-tint: '#c7c3e2'
  primary: '#c7c3e2'
  on-primary: '#2f2e46'
  primary-container: '#0d0c22'
  on-primary-container: '#7b7994'
  inverse-primary: '#5d5c76'
  secondary: '#d3fbff'
  on-secondary: '#00363a'
  secondary-container: '#00eefc'
  on-secondary-container: '#00686f'
  tertiary: '#abd600'
  on-tertiary: '#283500'
  tertiary-container: '#0b1100'
  on-tertiary-container: '#6a8600'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#e3dffe'
  primary-fixed-dim: '#c7c3e2'
  on-primary-fixed: '#1a1930'
  on-primary-fixed-variant: '#46445d'
  secondary-fixed: '#7df4ff'
  secondary-fixed-dim: '#00dbe9'
  on-secondary-fixed: '#002022'
  on-secondary-fixed-variant: '#004f54'
  tertiary-fixed: '#c3f400'
  tertiary-fixed-dim: '#abd600'
  on-tertiary-fixed: '#161e00'
  on-tertiary-fixed-variant: '#3c4d00'
  background: '#121415'
  on-background: '#e2e2e3'
  surface-variant: '#333536'
  deep-obsidian: '#050505'
  electric-blue: '#00F0FF'
  acid-lime: '#CCFF00'
  glass-stroke: rgba(255, 255, 255, 0.12)
typography:
  headline-xl:
    fontFamily: Montserrat
    fontSize: 96px
    fontWeight: '900'
    lineHeight: 100px
    letterSpacing: -0.04em
  headline-xl-mobile:
    fontFamily: Montserrat
    fontSize: 48px
    fontWeight: '900'
    lineHeight: 52px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Montserrat
    fontSize: 64px
    fontWeight: '800'
    lineHeight: 72px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Montserrat
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
  body-lg:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '400'
    lineHeight: 32px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  label-caps:
    fontFamily: Geist
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.15em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  container-max: 1440px
  gutter: 32px
  margin-desktop: 80px
  margin-mobile: 24px
  section-gap: 160px
---

## Brand & Style

The design system is engineered for high-end 3D portfolios, targeting a demographic of creative directors and tech-forward innovators. It evokes a "Tech-Noir" atmosphere—sophisticated, mysterious, and cinematic. 

The aesthetic is a fusion of **Minimalism** and **Glassmorphism**, leveraging deep obsidian canvases to make 3D renders appear as if they are emitting their own light. The interface acts as a silent gallery, using generous whitespace (or "blackspace") to frame work with a premium, editorial feel. Motion and depth are central to the experience, mimicking the physical properties of light passing through glass and onto matte surfaces.

## Colors

The palette is anchored in a "Dark Mode" default. **Deep Obsidian** serves as the primary background to maximize the perceived contrast of 3D renders. 

- **Primary & Neutral:** We use a hierarchy of blacks and deep charcoals (`#0D0C22`) to create structural depth. Pure white is reserved strictly for high-priority typography and icons.
- **Accents:** **Electric Blue** and **Acid Lime** are used sparingly as high-energy "light sources" for interactive states, progress indicators, and call-to-actions.
- **Glass Surfaces:** Semi-transparent layers use a white-tinted alpha channel to create a frosted effect against the dark background.

## Typography

Typography follows a brutalist hierarchy. Headings are massive and impactful, using **Montserrat** with heavy weights and tight tracking to command attention. 

**Inter** provides a clean, neutral balance for long-form descriptions and project details, ensuring high legibility against dark backgrounds. For technical metadata and UI labels, **Geist** is utilized for its monospaced, "developer-tool" precision, reinforcing the tech-noir narrative. On mobile, headlines scale aggressively to maintain their "oversized" character without breaking the layout.

## Layout & Spacing

The layout utilizes an **asymmetrical 12-column grid** designed to feel dynamic and unaligned. 

- **Horizontal Rhythm:** Key project showcases utilize a horizontal scroll mechanism on desktop, breaking the traditional vertical flow. 
- **Whitespace:** Extreme vertical gaps (`160px+`) are used between sections to allow the viewer's eyes to reset between different visual styles.
- **Reflow:** On mobile, the layout transitions to a stacked vertical format, but maintains the "oversized" margin strategy (`24px`) to ensure content never feels cramped. Asymmetry is maintained by offsetting images and text blocks by single-column widths.

## Elevation & Depth

Depth is not communicated through traditional drop shadows, but through **Tonal Layering** and **Glassmorphism**.

1.  **Level 0 (Base):** Deep Obsidian (`#050505`).
2.  **Level 1 (Cards/Panels):** Semi-transparent white (`rgba(255,255,255,0.05)`) with a `20px` backdrop blur. This creates a "smoked glass" look.
3.  **Level 2 (Active Elements):** Subtle `1px` inner-borders using `glass-stroke` to define edges. 
4.  **Lighting:** Subtle radial gradients (20% opacity) in Electric Blue are placed behind primary images to simulate a glowing light source illuminating the UI from behind.

## Shapes

The design system uses a **Soft** shape language to contrast with the aggressive typography. Small corner radii (`4px` to `8px`) are applied to buttons and image containers to prevent the UI from feeling too "sharp" or hostile. Large image containers for 3D renders should remain sharp (`0px`) to feel like edge-to-edge cinematic frames, while interactive UI components (buttons, chips) use a subtle radius to indicate touchability.

## Components

- **Buttons:** Primary buttons are ghost-style with a `1px` solid white border and a hover state that fills with Electric Blue. Text is always uppercase `label-caps`.
- **Glass Cards:** Used for project metadata. Feature a `backdrop-filter: blur(12px)` and a subtle top-down linear gradient border to catch the "light."
- **Interactive Chips:** Small, pill-shaped tags used for tech-stack or category labels. They use a low-opacity Electric Blue background and no border.
- **Input Fields:** Minimalist under-line inputs only. The line glows Electric Blue upon focus.
- **Project Runners:** Large-scale image placeholders that utilize a 16:9 or 21:9 aspect ratio. On hover, these should slightly scale up (1.05x) with a smooth ease-out transition to simulate depth.
- **Custom Cursor:** A circular "lens" cursor that inverts the colors of elements beneath it, reinforcing the high-end boutique feel of the portfolio.