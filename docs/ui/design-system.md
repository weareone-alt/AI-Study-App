# Design System

## Principles

1. **Simple** — no visual clutter, clear hierarchy
2. **Student-friendly** — approachable, not corporate
3. **Fast** — minimal layout shifts, quick interactions
4. **Responsive** — mobile-first, works on all screen sizes

## Foundation

- **Component library:** shadcn/ui (copy-paste, no runtime lock-in)
- **Styling:** Tailwind CSS v4 with CSS variables
- **Icons:** Lucide React
- **Fonts:** Geist Sans (body) + Geist Mono (code)

---

## Colors

All colors are defined as CSS variables in `src/app/globals.css` using oklch. Reference them via Tailwind utility classes.

### Semantic Colors

| Token                    | Usage                    | Tailwind class                       |
| ------------------------ | ------------------------ | ------------------------------------ |
| `--background`           | Page background          | `bg-background`                      |
| `--foreground`           | Primary text             | `text-foreground`                    |
| `--primary`              | Primary actions, buttons | `bg-primary`, `text-primary`         |
| `--primary-foreground`   | Text on primary bg       | `text-primary-foreground`            |
| `--secondary`            | Secondary actions        | `bg-secondary`, `text-secondary`     |
| `--secondary-foreground` | Text on secondary bg     | `text-secondary-foreground`          |
| `--muted`                | Subtle backgrounds       | `bg-muted`                           |
| `--muted-foreground`     | De-emphasized text       | `text-muted-foreground`              |
| `--accent`               | Highlights, hover states | `bg-accent`                          |
| `--accent-foreground`    | Text on accent bg        | `text-accent-foreground`             |
| `--destructive`          | Errors, delete actions   | `bg-destructive`, `text-destructive` |

### Surface Colors

| Token                  | Usage               | Tailwind class            |
| ---------------------- | ------------------- | ------------------------- |
| `--card`               | Card backgrounds    | `bg-card`                 |
| `--card-foreground`    | Card text           | `text-card-foreground`    |
| `--popover`            | Popover/dropdown bg | `bg-popover`              |
| `--popover-foreground` | Popover text        | `text-popover-foreground` |

### Border & Input Colors

| Token      | Usage              | Tailwind class  |
| ---------- | ------------------ | --------------- |
| `--border` | Default borders    | `border-border` |
| `--input`  | Form input borders | `border-input`  |
| `--ring`   | Focus rings        | `ring-ring`     |

### Dark Mode

Dark mode uses the `.dark` class on `<html>`. All color tokens automatically swap values. Use semantic tokens (not raw colors) so dark mode works without extra code.

---

## Typography

### Font Families

| Font       | CSS variable        | Tailwind class | Usage           |
| ---------- | ------------------- | -------------- | --------------- |
| Geist Sans | `--font-sans`       | `font-sans`    | Body text, UI   |
| Geist Mono | `--font-geist-mono` | `font-mono`    | Code, technical |

### Type Scale

Use Tailwind's built-in scale. Preferred sizes for this app:

| Element         | Class                                   | Size        |
| --------------- | --------------------------------------- | ----------- |
| Page title      | `text-3xl font-bold tracking-tight`     | 30px        |
| Section heading | `text-2xl font-semibold tracking-tight` | 24px        |
| Card title      | `text-lg font-medium`                   | 18px        |
| Body            | `text-sm` or `text-base`                | 14px / 16px |
| Caption / label | `text-xs text-muted-foreground`         | 12px        |
| Small detail    | `text-xs`                               | 12px        |

### Rules

- Use `tracking-tight` on headings (`text-2xl` and above)
- Use `text-muted-foreground` for secondary/supporting text
- Use `font-medium` or `font-semibold` for emphasis, not `font-bold` (except page titles)
- Never use more than two font weights in one component

---

## Spacing

Use Tailwind's default spacing scale. Preferred values for consistency:

### Content Spacing

| Context                           | Value   | Class                          |
| --------------------------------- | ------- | ------------------------------ |
| Page horizontal padding (mobile)  | 16px    | `px-4`                         |
| Page horizontal padding (desktop) | 24-32px | `px-6` / `px-8`                |
| Section vertical gap              | 24-32px | `gap-6` / `gap-8`              |
| Card internal padding             | 16px    | `p-4` (handled by shadcn Card) |
| Between related elements          | 8px     | `gap-2`                        |
| Between grouped items             | 12-16px | `gap-3` / `gap-4`              |

### Content Width

| Context                     | Class                   |
| --------------------------- | ----------------------- |
| Max content width           | `max-w-5xl` (1024px)    |
| Narrow content (text-heavy) | `max-w-2xl` (672px)     |
| Full bleed                  | No max-width constraint |

---

## Border Radius

Controlled by the `--radius` CSS variable (default: `0.625rem`). shadcn components use computed variants:

| Token         | Value          | Tailwind class |
| ------------- | -------------- | -------------- |
| `--radius-sm` | `0.6 * radius` | `rounded-sm`   |
| `--radius-md` | `0.8 * radius` | `rounded-md`   |
| `--radius-lg` | `1.0 * radius` | `rounded-lg`   |
| `--radius-xl` | `1.4 * radius` | `rounded-xl`   |

Default for custom components: `rounded-lg`. Cards use `rounded-xl`.

---

## Button Styles

Buttons use the shadcn `Button` component (`src/components/ui/button.tsx`).

### Variants

| Variant       | Usage                                | Example             |
| ------------- | ------------------------------------ | ------------------- |
| `default`     | Primary actions (Upload, Start Quiz) | Dark bg, light text |
| `secondary`   | Secondary actions (Cancel, Back)     | Light bg, dark text |
| `outline`     | Tertiary actions, toggles            | Border only         |
| `ghost`       | Subtle actions, nav items            | No bg until hover   |
| `destructive` | Delete, remove                       | Red tint            |
| `link`        | Inline text links                    | Underline on hover  |

### Sizes

| Size      | Usage                             | Height      |
| --------- | --------------------------------- | ----------- |
| `xs`      | Compact UI, tags                  | 24px        |
| `sm`      | Secondary actions in tight spaces | 28px        |
| `default` | Standard buttons                  | 32px        |
| `lg`      | Primary CTA, emphasized actions   | 36px        |
| `icon`    | Icon-only buttons                 | 32px square |

### Usage Rules

- One primary (`default`) button per section
- Use `lg` for main page CTAs
- Use `ghost` for navigation items
- Touch targets: all buttons are at least 24px tall; prefer `default` or `lg` on mobile

```tsx
import { Button } from "@/components/ui/button";

<Button variant="default" size="lg">Upload Materials</Button>
<Button variant="outline">Cancel</Button>
<Button variant="ghost" size="icon"><Icon /></Button>
```

---

## Card Styles

Cards use the shadcn `Card` component (`src/components/ui/card.tsx`).

### Anatomy

```tsx
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";

<Card>
  <CardHeader>
    <CardTitle>Title</CardTitle>
    <CardDescription>Supporting text</CardDescription>
  </CardHeader>
  <CardContent>{/* Content here */}</CardContent>
  <CardFooter>{/* Actions here */}</CardFooter>
</Card>;
```

### Sizes

| Size      | Usage                                |
| --------- | ------------------------------------ |
| `default` | Standard cards (dashboard, features) |
| `sm`      | Compact cards (quick actions, stats) |

### Rules

- Cards use `bg-card` and a subtle ring border (`ring-1 ring-foreground/10`)
- Don't nest cards inside cards
- Use `CardFooter` for actions; it gets a `border-t` and muted background
- On mobile, cards should be full-width (`w-full`)

---

## Responsive Rules

### Approach

Mobile-first: base styles target phones. Scale up with breakpoints.

### Breakpoints

| Prefix | Min width | Target                       |
| ------ | --------- | ---------------------------- |
| (none) | 0px       | Phones (iPhone, Android)     |
| `sm`   | 640px     | Large phones, small tablets  |
| `md`   | 768px     | Tablets (iPad portrait)      |
| `lg`   | 1024px    | Tablets (landscape), laptops |
| `xl`   | 1280px    | Desktops                     |

### Layout Patterns

| Context         | Mobile              | Tablet+ (`md`) | Desktop (`lg`) |
| --------------- | ------------------- | -------------- | -------------- |
| Navigation      | Bottom tab bar      | Bottom tab bar | Sidebar        |
| Content padding | `px-4`              | `px-6`         | `px-8`         |
| Grid columns    | 1 col               | 2 col          | 3 col          |
| Cards           | Full width, stacked | 2-col grid     | 3-col grid     |
| Page title      | `text-2xl`          | `text-3xl`     | `text-3xl`     |

### Touch Targets

- Minimum interactive size: 44x44px on mobile
- Buttons: use `size="default"` or larger on touch devices
- Nav items: full-width tap targets with adequate padding

### Common Responsive Pattern

```tsx
<div className="grid grid-cols-1 gap-4 px-4 md:grid-cols-2 md:px-6 lg:grid-cols-3 lg:px-8">
  {/* cards */}
</div>
```

---

## Separator

Use the `Separator` component for visual dividers between sections.

```tsx
import { Separator } from "@/components/ui/separator";

<Separator />                          {/* horizontal */}
<Separator orientation="vertical" />   {/* vertical */}
```

---

## Installed Components

| Component | File                              | Purpose                 |
| --------- | --------------------------------- | ----------------------- |
| Button    | `src/components/ui/button.tsx`    | All interactive buttons |
| Card      | `src/components/ui/card.tsx`      | Content containers      |
| Separator | `src/components/ui/separator.tsx` | Visual dividers         |

Add new components with `npx shadcn add <name>` as features require them.

---

## Accessibility

### Requirements

- **WCAG AA** compliance minimum
- Color contrast: 4.5:1 for normal text, 3:1 for large text (18px+ or 14px+ bold)
- All interactive elements reachable and operable via keyboard
- Visible focus indicators (provided by shadcn's `focus-visible:ring` styles)

### Keyboard Navigation

- `Tab` / `Shift+Tab` to move between interactive elements
- `Enter` / `Space` to activate buttons and links
- `Escape` to close modals, popovers, dropdowns
- Arrow keys for navigation within groups (tabs, radio buttons, menus)

### Semantic HTML

- Use `<main>` for primary content area (one per page)
- Use `<nav>` for navigation sections (with `aria-label` if multiple)
- Use `<section>` with a heading for distinct page regions
- Use `<header>` and `<footer>` for page/section chrome
- Maintain heading hierarchy: one `<h1>` per page, then `<h2>`, `<h3>` in order

### ARIA Patterns

- Icon-only buttons: `aria-label="Description of action"`
- Loading states: `aria-busy="true"` on the loading container
- Dynamic updates: `aria-live="polite"` for status messages (quiz scores, processing status)
- Navigation landmarks: `aria-label` on `<nav>` elements (e.g., "Main navigation", "Bottom navigation")
- Disabled controls: `aria-disabled="true"` (shadcn handles this via `disabled` prop)

### Color

- Never use color as the sole indicator — pair with icons, text, or patterns
- Dark mode must maintain the same contrast ratios as light mode
- Destructive actions use both red color and a warning icon
