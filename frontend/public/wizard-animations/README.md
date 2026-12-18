# Wizard animations

Seven pixel-wizard animations, written in plain HTML and CSS with a tiny JS helper. They need no libraries and no build step, and work with any framework.

| Name | Behaviour |
|---|---|
| `idle` | Breathing loop |
| `wave` | Two-arm wave loop |
| `poke` | Idle that jumps when clicked (needs the JS) |
| `painting` | Painting scene loop |
| `campfire` | Campfire scene loop |
| `entrance` | Pops out of a dust cloud, plays once, then idles |
| `exit` | Vanishes in a dust cloud, plays once, then is gone |

## 1. Copy the folder

Put the whole `wizard-animations/` folder where your site serves static files:

- Plain HTML site: next to your pages
- Vite / React / Vue / Svelte: `public/wizard-animations/`
- Next.js: `public/wizard-animations/`
- Astro: `public/wizard-animations/`

## 2. Load the CSS and JS once

```html
<link rel="stylesheet" href="/wizard-animations/wizard-animations.css">
<script src="/wizard-animations/wizard-animations.js" defer></script>
```

The JS is only needed for `poke` and for replaying the entrance or exit.

## 3. Paste a snippet

Each file in `snippets/` is the markup for one animation. Paste it where the wizard should appear.

**Important:** the image paths in the snippets start with `assets/`. Change them to where the folder lives on your site, for example find and replace `src="assets/` with `src="/wizard-animations/assets/`. The CSS file already finds its own images, so it needs no change.

Open `demo.html` to see all seven working.

## Entrance and exit

Both play as soon as they appear on the page. To play them again:

```js
const el = document.querySelector('.wz-exit');
WizardAnimations.replay(el); // restarts it and returns the new element
```

A typical flow is to show `entrance` when the page loads. When the wizard should leave, replace it with the `exit` markup.

## React / Vue

Paste the snippet as markup in your component. In React, rename `class` to `className` and turn `style="..."` into style objects. If you'd rather not convert, render the snippet with `dangerouslySetInnerHTML` (React) or `v-html` (Vue).

## Size

The figure animations are 288 × 416 px and the two scenes are 416 × 416 px. To scale them, set `zoom` on the wrapper:

```html
<div class="wz wz-idle" style="zoom: 0.5"> … </div>
```

If you use `transform: scale()` instead, add `transform-origin: top left`.

## Reduced motion

Visitors who turn on "reduce motion" in their system settings get a still wizard instead of the animation.
