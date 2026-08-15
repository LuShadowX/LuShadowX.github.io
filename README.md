# Blue Link

A personal blog by **Shadow_Lu** — machine learning, systems, and the code in between.

Plain HTML, one CSS file, ~130 lines of vanilla JavaScript. No framework, no build step,
no dependencies, no tracking. Open `index.html` in a browser and it works.

---

## Run it

Any static server will do:

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

Opening `index.html` directly from the filesystem also works — relative paths only.

## Deploy it

Drop the whole folder on GitHub Pages, Netlify, Vercel, Cloudflare Pages, or any
static host. There is nothing to build. `404.html` is picked up automatically by
GitHub Pages, Netlify, and Cloudflare Pages.

---

## Files

```
index.html            front page — masthead, featured post, editorial grid, category filter
archive.html          every post, newest first
about.html            who writes this
404.html
posts/
  _template.html      copy this to start a new post
  *.html              one file per post
assets/css/style.css  the entire design system (one stylesheet)
assets/js/main.js     theme toggle, header rule, category filter, reading progress
assets/img/mark.svg      the monogram
assets/img/wordmark.svg  the BLUE LINK logotype
```

## The logo

`mark.svg` and `wordmark.svg` are drawn as **solid black shapes on transparent**
and pulled into the page as CSS masks, not as `<img>`:

```css
.brand-fill {
  background-image: linear-gradient(96deg, var(--brand-1), var(--brand-2), var(--brand-3));
  mask-image: url(../img/wordmark.svg);
}
```

The shape comes from the file, the colour comes from the stylesheet. That is why
one logo file works in both themes — swap `--brand-1/2/3` and the logo follows.
The scuffs across the letterforms are holes punched in the mask, so the paper
shows through them rather than a fake grey being painted on top.

If you replace either file, keep it **black shapes on transparent** and keep the
aspect ratio (the wordmark is `728 × 126`, declared in CSS as `aspect-ratio`).
A coloured SVG will come out as a solid blue silhouette.

Both logos appear in three places: the header lockup, the front-page masthead,
and the footer. Every one of them carries a real `Blue Link` text node
(`.brand__text`) that is visually hidden — so screen readers and any browser
without mask support still get the name.

---

## Adding a post

Three steps. There is no database and no config file.

**1. Copy the template**

```sh
cp posts/_template.html posts/my-new-post.html
```

Fill in the slots marked with `<!-- -->` comments: title, description, index number,
category, dates, read time, image seed, headline, deck, body, and the prev/next links
at the bottom. Bump the *Newer* link on the post that used to be newest so it points
back at yours.

Inside `<div class="prose">` you have exactly these pieces, and nothing else is styled:

| Markup | What it is |
| --- | --- |
| `<p class="lead">` | first paragraph only — gets the drop cap |
| `<p>` | body paragraph |
| `<h2>` / `<h3>` | section subheads |
| `<pre><code>` | code block (keep lines under ~68 characters) |
| `<blockquote class="pull">…<cite>…</cite></blockquote>` | pull-quote |
| `<figure><img><figcaption>` | captioned image — add `class="wide"` to break the measure |
| `<p class="note">` | small aside |
| `<a href="…">` | inline link — automatically blue |

**2. Add a row to `archive.html`**

```html
<li class="index-row">
  <a href="posts/my-new-post.html">
    <span class="idx">11</span>
    <span class="meta index-row__date">02 Sep</span>
    <span class="index-row__title">My New Post</span>
    <span class="index-row__cat">Code</span>
  </a>
</li>
```

**3. Add a card to `index.html`**

Copy any existing `<article class="entry …">` block from the stream, change the text,
and give it a placement class. The placement classes decide the size and the offset —
that's what keeps the grid from looking like a row of identical cards:

| Class | Placement on a wide screen |
| --- | --- |
| `e-a` | columns 1–5 |
| `e-b` | columns 7–12, pushed down |
| `e-c` | full width — use with `entry--broad` for a text-only post |
| `e-d` `e-e` `e-f` | thirds; `e-e` sits lower than its neighbours |
| `e-g` | columns 1–4 |
| `e-h` | columns 6–12 |
| `e-i` | columns 3–10 |

Also update the counts in the filter chips near the top of `index.html`, and add a
`data-category` value (`ml`, `systems`, `notebook`, `code`) to your `<article>`.

Image sizes: `frame--4x5`, `frame--3x2`, `frame--1x1`, `frame--16x9`.

---

## Retheming

Every colour, typeface, size, space and easing curve in the site lives in the
`:root` block at the top of `assets/css/style.css`. Change it there and the whole
site follows — nothing is hard-coded further down.

```css
:root {
  --paper:  #f2f1ed;   /* page ground — deliberately not #fff */
  --ink:    #121211;   /* text — deliberately not #000 */
  --muted:  #63625b;   /* meta, captions, dates */
  --rule:   #d6d4cb;   /* the 1px hairlines */
  --link:   #0b34e8;   /* the only colour in the running text */

  --brand-1: #16217a;  /* logotype gradient, dark end */
  --brand-2: #1f31c4;
  --brand-3: #3d55f0;  /* logotype gradient, light end */

  --display: "Fraunces", Georgia, serif;              /* headlines */
  --text:    "Libre Franklin", Helvetica, sans-serif; /* everything else */

  --max:     1320px;   /* page width */
  --measure: 68ch;     /* article line length */
}
```

Dark mode is **hand-tuned, not inverted** — it lives in the
`:root[data-theme="dark"]` block just below, plus a matching
`@media (prefers-color-scheme: dark)` block for visitors who never touch the toggle.
If you change a light value, change its dark twin in both places.

A few rules of thumb if you retheme:

- Keep `--paper` off-white and `--ink` off-black. Pure `#fff` on `#000` looks cheap.
- `--link` is the only colour on the site. If you add a second, the idea stops working.
- Check contrast after any change: `--muted` on `--paper` should stay above 4.5:1.

To swap a typeface, change the two font stacks above **and** the Google Fonts
`<link>` in each page's `<head>`. Everything else is inherited.

---

## What the JavaScript does

`assets/js/main.js` has four jobs and no dependencies:

1. **Theme toggle** — writes `data-theme` on `<html>`, remembers it in `localStorage`,
   and defaults to the system preference. A tiny inline script in each `<head>`
   applies the saved theme before first paint so there is no flash.
2. **Header hairline** — the rule under the header appears once you scroll.
3. **Category filter** — on the front page. The buttons are `hidden` in the markup and
   revealed by JS, so a visitor without JavaScript never sees a dead control.
4. **Reading progress** — the 2px blue bar at the top of a post.

Everything degrades: with JavaScript off, every page still renders and every link works.

`prefers-reduced-motion` is respected throughout — all transitions and the image hover
are switched off, not merely shortened.

---

## Licence

Words and design: © Shadow_Lu. Photographs are placeholders from
[picsum.photos](https://picsum.photos) — swap them before publishing anything real.
