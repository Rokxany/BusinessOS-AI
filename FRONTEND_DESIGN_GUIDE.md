# BusinessOS AI Front-End Design Standard

Use this standard for every new BusinessOS AI screen. Existing role permissions and navigation must be respected; do not expose modules that are unavailable to a role.

## Typography

### Font stack

```css
font-family: Manrope, "Plus Jakarta Sans", Arial, sans-serif;
```

- **Primary font:** Manrope — dashboards, POS, supplier, administration and operational screens.
- **Secondary font:** Plus Jakarta Sans — customer-facing marketplace and authentication screens that already use it.
- **Tertiary fallback:** Arial, then the system sans-serif fallback.
- Do not introduce additional fonts without approval.

### Type hierarchy

| Usage | Desktop size | Mobile size | Weight | Line height |
|---|---:|---:|---:|---:|
| Page/display heading | 34px | 29px | 700 | 1.08 |
| Section heading | 18px | 17px | 700 | 1.25 |
| KPI value | 21px | 20px | 750 | 1.15 |
| Card title/navigation | 12–13px | 13px | 600–700 | 1.35 |
| Primary body text | 13px | 13px | 500 | 1.55 |
| Secondary/helper text | 10–11px | 11px | 500 | 1.45 |
| Compact metadata/chart labels | 9px minimum | 10px minimum | 500–700 | 1.4 |

Avoid text below 9px. Important instructions, buttons and table values must never use the metadata size.

## Core colors

| Token | Value | Usage |
|---|---|---|
| Primary | `#7131E8` | Main actions, active navigation, links and highlights |
| Primary dark | `#5120BD` | Gradients, pressed states and strong accents |
| Secondary | `#17143F` | Main sidebar and dark navigation surfaces |
| Tertiary | `#F0E8FF` | Selected backgrounds, icon tiles and subtle purple surfaces |
| Page background | `#F6F5FA` | Dashboard application background |
| Card surface | `#FFFFFF` | Cards, tables, panels and forms |
| Primary text | `#17142D` | Headings and important values |
| Secondary text | `#746D80` | Descriptions, labels and supporting text |
| Border | `#E3DEEA` | Card, table and input borders |

### Status colors

- Success: `#159A73`
- Information: `#177BC4`
- Warning: `#EF7B35`
- Error/critical: `#E33D55`

Role accents may support identification—Supplier green, Rider blue, Operations orange and Manager indigo—but purple remains the primary BusinessOS brand color.

## Spacing and sizing

- Base spacing unit: **4px**.
- Preferred spacing values: **8, 12, 16, 24 and 32px**.
- Dashboard content padding: **22px desktop**, **14px tablet/mobile**.
- Grid gap: **12–16px**.
- Card internal padding: **14–18px**.
- Card radius: **15–18px**.
- Button/input height: **43–46px**.
- Icon size: **19–23px**; small helper icons may be 13–17px.
- Desktop sidebar: **272px**.
- Compact desktop sidebar: **242px**.
- Top bar: **68px**.

Do not remove spacing merely to fit everything above the fold. Readability and clear grouping take priority.

## Responsive breakpoints

- Compact desktop: `1280px`
- Tablet/navigation collapse: `900px`
- Mobile: `600px`

On mobile, hide the fixed sidebar behind a menu, stack dashboard panels, and allow KPI cards to scroll horizontally. Never let the page itself overflow horizontally.

## Component rules

- Use white cards over the light gray page background.
- Use the navy sidebar for internal workspaces.
- Reserve strong gradients for the overview banner and active navigation.
- Use one clear primary action per section.
- Tables must keep headings, values and status badges readable.
- Use the same icon style throughout: outlined, rounded and approximately 1.8px stroke.
- Role sidebars must show only permitted modules. Shared styling does not mean shared permissions.
- For now, only overview dashboards are implemented. Other sidebar destinations remain placeholders until their screens are designed.
