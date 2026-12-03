# Liquid macaron

A liquid-glass skin for DeepSeek Harness. Three macaron palettes, each with its own light and dark theme — switch at runtime, no restart.

![Liquid macaron, pistachio palette in light theme](img/overview-pistachio.png)

## What it does

- **Glass where glass belongs.** Bubbles, cards and code blocks each get their own material. The composer is the focal point and carries the heaviest refraction.
- **Three palettes.** Creamy pistachio and melon (default), sky mint and peach, sakura sea-salt soda. Pick one from the plugin page; it applies immediately.
- **Two modes per palette.** Dark mode is not a dimmed light mode — each palette gets its own night palette, with deeper surfaces and brighter highlights.
- **Follows your system settings.** Reduced transparency and reduced motion are both respected: glass panels fall back to opaque colours, and the ambient glow stops animating.
- **Leaves the layout alone.** Only colours and materials change. Radii, sizes and spacing are exactly the names DeepSeek Harness ships.

![Sakura palette in dark theme](img/overview-sakura-dark.png)

## Install

In the app: **Settings → Plugins → Add plugin**, then enter:

```
dsh-skin-liquid-pistachio
```

From GitHub instead, without npm:

```
github:charles-fin-leo-mc/dsh-skin-liquid-pistachio
```

After installing, hard-refresh (Ctrl+Shift+R) or restart DSH. A plain F5 often is not enough — that is how DSH loads its assets, not a problem with the skin.

## Configuration

| Field | Default | Notes |
| --- | --- | --- |
| `palette` | `pistachio` | `pistachio`, `mint` or `sakura` |
| `rebrand` | `false` | Let the skin take over the tab title and favicon. Off by default — decide deliberately whether you want that. |

## Compatibility

DeepSeek Harness `0.2.0-rc.2` and later 0.2.x, on both the web and desktop profiles.

- The full edge refraction needs Chromium's `feDisplacementMap`. Firefox and Safari fall back to CSS highlights alone: flatter, but fully functional.
- Only colour tokens are remapped, never structural ones. If a future DSH release renames a class and one material stops applying, the palette layer still holds — it will not break your interface.

## Licence

MIT.
