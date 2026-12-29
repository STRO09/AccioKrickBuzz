---
name: AccioKrickBuzz
description: Existing Tailwind v4 and Next.js App Router UI foundation built on warm stone surfaces, slate-blue accents, and semantic CSS custom properties.
colors:
  primary: "#3368A0"
  secondary: "#66A3BF"
  warm-stone: "#F2EFE7"
  sage-mist: "#C8DFDB"
  ink-charcoal: "#17202A"
  slate-muted: "#53616B"
  sage-border: "#B8CECB"
  emerald-success: "#2E7D5B"
  amber-warning: "#C47A20"
  crimson-destructive: "#C94A4A"
  cerulean-info: "#3F7FA6"
  dark-canvas: "#101A22"
  dark-surface: "#1A2B35"
  dark-foreground: "#EEF4F3"
  dark-muted: "#A9BCBF"
  dark-primary: "#6FA8D1"
  dark-secondary: "#78B7C9"
  dark-border: "#30434C"
typography:
  display:
    fontFamily: "Geist, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.33
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Geist, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.4
  title:
    fontFamily: "Geist, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.5
  body:
    fontFamily: "Geist, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.43
  label:
    fontFamily: "Geist, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.33
rounded:
  sm: "0.375rem"
  md: "0.625rem"
  lg: "0.875rem"
  xl: "1.25rem"
spacing:
  xs: "0.25rem"
  sm: "0.5rem"
  md: "1rem"
  lg: "1.5rem"
  xl: "2rem"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "#ffffff"
    rounded: "{rounded.md}"
    padding: "0 1rem"
    height: "2.5rem"
  button-secondary:
    backgroundColor: "{colors.sage-mist}"
    textColor: "{colors.ink-charcoal}"
    rounded: "{rounded.md}"
    padding: "0 1rem"
    height: "2.5rem"
  button-outline:
    backgroundColor: "{colors.warm-stone}"
    textColor: "{colors.ink-charcoal}"
    rounded: "{rounded.md}"
    padding: "0 1rem"
    height: "2.5rem"
  button-destructive:
    backgroundColor: "{colors.crimson-destructive}"
    textColor: "#ffffff"
    rounded: "{rounded.md}"
    padding: "0 1rem"
    height: "2.5rem"
  card:
    backgroundColor: "{colors.warm-stone}"
    textColor: "{colors.ink-charcoal}"
    rounded: "{rounded.xl}"
    padding: "1rem"
  input:
    backgroundColor: "{colors.warm-stone}"
    textColor: "{colors.ink-charcoal}"
    rounded: "{rounded.md}"
    padding: "0 0.75rem"
    height: "2.5rem"
---

# Design System: AccioKrickBuzz

## Overview
**Creative North Star: "Warm Stone & Slate Utility"**

AccioKrickBuzz's current frontend is a Next.js App Router portal starter built with Tailwind CSS v4 (`@import "tailwindcss"`), `next-themes` class-based theming, and `lucide-react` iconography. In light mode, it pairs a warm stone canvas (`#F2EFE7`) with muted sage-tinted surfaces (`#C8DFDB`) and steel-blue primary actions (`#3368A0`). In dark mode, it shifts to deep slate-navy surfaces (`#101A22` and `#1A2B35`) with brightened sky-blue accents (`#6FA8D1`).

The UI is structured around utilitarian dashboard and portal primitives—cards, tables, collapsible sidebars, modals, and form controls—defined through semantic CSS custom properties in `client/app/globals.css` rather than hardcoded component colors.

**Key Characteristics:**
- **Semantic token architecture:** All surfaces, text, borders, and states map from `:root` / `.dark` variables into Tailwind v4 `@theme inline` utilities.
- **Warm-neutral light mode, cool-slate dark mode:** Soft parchment-stone backgrounds paired with sage-tinted secondary surfaces and crisp 1px borders.
- **Geist-first typography:** A single sans-serif family (`Geist`) handles display headings, UI labels, and body copy.
- **Restrained elevation:** Hairline borders (`border-border`) carry most structural separation, with `shadow-sm` on cards and `shadow-lg`/`shadow-xl` reserved for floating menus and modals.

## Colors
The palette separates brand accents, neutral surfaces, and semantic status indicators, with paired overrides for `.dark` mode.

### Primary & Secondary
- **Steel Blue (`--primary`)** (`#3368A0` light / `#6FA8D1` dark): Primary buttons, focus rings (`focus:ring-primary`), active spinner border, and inline text links.
- **Sky Slate (`--secondary`)** (`#66A3BF` light / `#78B7C9` dark): Secondary brand accent token exposed as `bg-secondary` / `text-secondary`.

### Neutral Surfaces & Text
- **Warm Stone (`--background`)** (`#F2EFE7` light / `#101A22` dark): Page canvas, card backgrounds, form inputs, select triggers, and modal containers.
- **Sage Mist (`--surface`)** (`#C8DFDB` light / `#1A2B35` dark): Secondary button fills, hover states (`hover:bg-surface`), table row hover/selection (`bg-surface/50`), card badges, and auth page backdrops.
- **Ink Charcoal (`--foreground`)** (`#17202A` light / `#EEF4F3` dark): Primary headings, body text, and interactive control labels.
- **Slate Muted (`--muted-foreground`)** (`#53616B` light / `#A9BCBF` dark): Supporting descriptions, table column headers, placeholders, and divider labels.
- **Sage Border (`--border`)** (`#B8CECB` light / `#30434C` dark): 1px structural borders across cards, inputs, tables, headers, and modal footers.

### Semantic States
- **Emerald Success (`--success`)** (`#2E7D5B` light / `#63B58B` dark): Completion and positive status feedback.
- **Amber Warning (`--warning`)** (`#C47A20` light / `#E0A04A` dark): Attention states, card warning text, and modal warning banners (`border-warning/30 bg-warning/10`).
- **Crimson Destructive (`--destructive`)** (`#C94A4A` light / `#E47777` dark): Destructive action buttons and form validation errors (`FormMessage`).
- **Cerulean Info (`--info`)** (`#3F7FA6` light / `#6FAAC8` dark): Informational states.

### Named Rules
**The Semantic Variable Rule.** Never use raw hex codes or component-specific color variables in UI components; reference the semantic tokens (`bg-background`, `bg-surface`, `text-foreground`, `border-border`) so light and dark modes stay synchronized via `.dark` overrides.

## Typography
**Display / Body / Label Fonts:** `Geist` (`--font-geist-sans`, mapped to `--app-font-body` and `--app-font-display`) via `next/font/google`. `--app-font-code` is mapped to `var(--font-geist-mono)` in `globals.css`, though only `Geist` is currently loaded in `client/app/layout.js`.

### Hierarchy
- **Display** (`700` bold, `1.5rem` / `text-2xl`, tight tracking): Top-level page titles such as the home dashboard heading.
- **Headline** (`600` semibold, `1.25rem` / `text-xl`, line-height `1.4`): Portal header titles, card titles (`CardHeader`), and auth headings.
- **Title** (`600` semibold, `1.125rem` / `text-lg`): Section and modal dialog titles (`Modal`).
- **Body** (`400` regular, `0.875rem` / `text-sm`, line-height `1.43`): Card descriptions (`leading-relaxed`), table cells, form inputs, and button labels (`font-medium`).
- **Label / Micro** (`500` medium or `400` regular, `0.75rem` / `text-xs`): Card badges and auth divider text (`OR`).

## Layout
The application uses a full-viewport portal shell (`h-dvh w-full`) combining a collapsible `Sidebar` on the left with a stacked `Header` (`h-16`) and scrollable `<main>` region on the right (`CompanyPortalLayout`).

- **Breakpoints:** Mobile threshold is `768px` (`BREAKPOINTS.mobile` in `client/constants/breakpoints.js`) for sidebar responsiveness, alongside Tailwind's `sm:` (`640px`), `md:` (`768px`), and `lg:` (`1024px`) utilities for header padding (`px-4 sm:px-6 lg:px-8`) and card grids (`grid gap-4 md:grid-cols-2 lg:grid-cols-3`).
- **Sidebar widths:** Collapses to `w-12` (`48px`) on mobile or `w-16` (`64px`) on desktop when closed, and expands to `w-64` (`256px`) when open with a `200ms` width transition.
- **Spacing rhythm:** `p-6` (`24px`) for page containers and modals, `p-4` (`16px`) for card content, `gap-4` (`16px`) for grid layouts, and `space-y-2` / `space-y-4` / `space-y-6` for vertical stacking.

## Elevation & Depth
Depth is primarily communicated through tonal contrast between `--background` and `--surface` paired with `1px` `border-border` hairlines, using shadows selectively for separation and overlays.

- **Flat / Hairline (`border border-border`):** Form inputs, search bars, select triggers, table headers/rows, and portal headers.
- **Subtle Card Lift (`shadow-sm`):** `Card` containers and centered auth cards (`0 1px 2px 0 rgb(0 0 0 / 0.05)`).
- **Floating Popover (`shadow-lg`):** `SelectContent` dropdown menus (`z-50`, `mt-2`).
- **Modal Overlay (`shadow-xl` + `bg-black/50 backdrop-blur-sm`):** `Modal` dialogs (`z-50`) centered over a dimmed, blurred backdrop.

## Shapes
Corner radii scale consistently from `globals.css` custom properties mapped into Tailwind `@theme inline`:
- **Small (`--app-radius-sm`: `0.375rem` / `6px`):** Option items (`SelectItem` via `rounded-sm`).
- **Medium (`--app-radius-md`: `0.625rem` / `10px`):** Interactive controls (`Button`, `Input`, `Search`, `SelectTrigger`, `SelectContent`, `ThemeToggle`, card badges, and warning banners via `rounded-md`).
- **Large (`--app-radius-lg`: `0.875rem` / `14px`):** Defined in theme tokens (`rounded-lg`).
- **Extra Large (`--app-radius-xl`: `1.25rem` / `20px`):** Primary containers (`Card`, `Modal`, and auth cards via `rounded-xl`).
- **Circular (`rounded-full`):** Loading `Spinner` (`border-2 border-border border-t-primary`).

## Components

### Buttons (`client/components/common/button/Button.jsx`)
Clean, rectangular action controls with `rounded-md`, `font-medium`, and `transition-colors`.
- **Variants:** `primary` (`bg-primary text-white hover:bg-primary/90`), `secondary` (`bg-surface text-foreground hover:bg-surface/80`), `outline` (`border border-border bg-background text-foreground hover:bg-surface`), `ghost` (`text-foreground hover:bg-surface`), `destructive` (`bg-destructive text-white hover:bg-destructive/90`).
- **Sizes:** `sm` (`h-8 px-3 text-sm`), `md` (`h-10 px-4 text-sm`, default), `lg` (`h-11 px-5 text-base`).
- **States:** `disabled:pointer-events-none disabled:opacity-50`.

### Cards (`client/components/common/card/`)
Structured content containers (`Card`, `CardHeader`, `CardContent`, `CardFooter`).
- **Anatomy:** `overflow-hidden rounded-xl border border-border bg-background shadow-sm`.
- **Header & Content:** `CardHeader` supports an optional `badge` (`rounded-md bg-surface px-2 py-1 text-xs`), `title` (`text-xl font-semibold`), `description` (`text-sm leading-relaxed text-muted-foreground`), and `warning` (`text-sm text-warning`). `CardContent` applies `space-y-3 p-4`.

### Form Inputs, Search & Select (`client/components/common/form/`, `search/`, `login/`)
Consistent `h-10` (`40px`) controls with `rounded-md border border-border bg-background text-sm`.
- **Text Inputs:** `px-3 outline-none focus:ring-2 focus:ring-primary`.
- **Search:** Left search icon (`h-4 w-4 text-muted-foreground`), `pl-9 pr-9`, `focus:ring-2 focus:ring-primary/30`, and optional clear (`X`) button on the right.
- **Select:** Keyboard-navigable (`ArrowUp`/`ArrowDown`/`Home`/`End`/`Enter`/`Escape` + typeahead) trigger with `ChevronDown` rotation, `SelectContent` (`max-h-60 overflow-y-auto p-1 shadow-lg`), and `SelectItem` (`rounded-sm px-3 py-2`, `Check` icon when selected).
- **Field Wrapper:** `FormField` (`space-y-2`), `FormLabel` (`text-sm font-medium`), and `FormMessage` (`role="alert"`, `text-sm text-destructive`).

### Modals (`client/components/common/modal/Modal.jsx`)
Accessible `role="dialog"` overlays with `Escape` and backdrop-click dismissal.
- **Anatomy:** `rounded-xl border border-border bg-background shadow-xl` over `bg-black/50 backdrop-blur-sm`, with sizes `sm` (`max-w-sm`) through `full` (`max-w-6xl`).
- **Sections:** Optional header (`p-6 pb-4`), warning banner (`border-warning/30 bg-warning/10 text-warning`), body (`p-6`), and right-aligned footer (`border-t border-border p-6`).

### Tables (`client/components/common/table/`)
Full-width responsive data tables (`overflow-x-auto`) with optional row selection.
- **Anatomy:** `TableHeader` (`border-b border-border`, `h-10 px-4 text-left font-medium text-muted-foreground`) and `TableRow` (`border-b border-border transition-colors hover:bg-surface/50`, `bg-surface/50` when selected, `px-4 py-3` cells).

### Navigation & Theme Controls (`client/components/common/sidebar/`, `layout/`, `ThemeToggle.jsx`)
- **Sidebar:** Responsive collapsible `<aside>` (`w-12`/`w-16` collapsed, `w-64` expanded) with `200ms` width transition.
- **ThemeToggle:** `h-9 w-9 rounded-md border border-border bg-background hover:bg-surface` toggling `Sun`/`Moon` icons via `next-themes`.

## Do's and Don'ts

### Do:
- **Do** use the semantic CSS variables (`bg-background`, `bg-surface`, `text-foreground`, `text-muted-foreground`, `border-border`, `bg-primary`) so components automatically support both light (`#F2EFE7` / `#C8DFDB`) and dark (`#101A22` / `#1A2B35`) themes.
- **Do** keep interactive control heights consistent at `h-10` (`40px`) for default buttons, inputs, search bars, and select triggers.
- **Do** pair `border-border` with `rounded-xl` on major containers (`Card`, `Modal`) and `rounded-md` on interactive controls.
- **Do** use `transition-colors` and the `--duration-fast` (`150ms`) / `--duration-normal` (`250ms`) / `--duration-slow` (`400ms`) timing scale for state changes.

### Don't:
- **Don't** hardcode hex colors (`#3368A0`, `#17202A`, etc.) or component-named CSS variables (`--sidebar-blue`) in component classes.
- **Don't** add heavy drop shadows to flat inputs or table rows; reserve `shadow-lg` and `shadow-xl` for floating popovers (`SelectContent`) and `Modal` dialogs.
- **Don't** bypass `FormField`, `FormLabel`, and `FormMessage` (`role="alert"`) when building form controls.
