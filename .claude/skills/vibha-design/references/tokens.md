# Tokens (Blocks)

Sources: `src/app/globals.css` (website) and `apps/mobile/src/theme/tokens.ts`
(app). If this file disagrees with them, the code wins. Colours, tiles and type:
`docs/design/BLOCKS.md`.

## Website variables under `[data-look="blocks"]`

| Variable | Light | Dark |
|---|---|---|
| `--background` | `#ffffff` | `#0d0d0d` |
| `--surface-1` / `--surface-2` | `#ffffff` / `#f0f0f0` | `#111111` / `#1e1e1e` |
| `--brand`, `--tile-blue` | `#2a37e8` | `#3541f0` |
| `--link`, `--ring`, `--chart-1` | `#2a37e8` | `#7f8cff` |
| `--primary` (lime fill, never words on white) | `#cdf24b` | `#cdf24b` |
| `--tile-wash` | `#e8eafd` | `#20244f` |
| `--tile-plain` | `#f0f0f0` | `#1e1e1e` |
| `--ds-track` (progress track) | `#d9dcf9` | `#33365c` |
| `--ds-field-line`, `--input` | `#767676` | `#8a8a8a` |
| `--ds-class` (class day) | `#c3c8fb` | `#3b4288` |
| `--radius` | 12px | 12px |
| `--shadow-hard-*` | none | none |

## Sizes

- Corners: 12px tiles and cards (`--ds-radius`, app `layout.radiusLg`), 10px
  buttons and fields (`--radius-input`, app `layout.radius`).
- Spacing steps: 4, 8, 12, 16, 24, 32, 48, 64.
- Targets: 44px or more on the web, 48 or more in the app.
- Type: the `type-*` classes (web), `<T v="...">` (app). Never under 12px.
