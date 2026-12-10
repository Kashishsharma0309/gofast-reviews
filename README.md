# GoFast Labs — Client Reviews

A premium reviews page in the GoFast Labs look: black page, white type,
lime accent (`#C6F432`), Satoshi + Geist fonts. No build step. Plain HTML, CSS and
JavaScript modules.

## Run it locally

ES modules need a local server (opening `index.html` directly won't work):

```powershell
python -m http.server 5173
```

Then open http://localhost:5173. (`npx serve .` works too.)

## Before going live

1. **Replace the sample reviews** in `src/data/reviews.js` with real reviews from
   real clients, with their permission to show their name and photo. The
   current entries are placeholders written to show the design.
2. **Add your Cloudinary cloud name** in `src/config/cloudinary.config.js`.
3. **Upload the photos** to Cloudinary using the public IDs in the data, e.g.
   `gofast-reviews/avatars/jenna-whitaker`. Missing photos fall back to initials.

## Cloudinary

All images go through one function, `resolveImage()` in `src/services/cloudinary.js`,
and all settings live in one file, `src/config/cloudinary.config.js`:

| Setting              | What it is                                              |
| -------------------- | ------------------------------------------------------- |
| `cloudName`          | Your cloud name. Filling this in turns Cloudinary on.   |
| `apiKey`             | Public key. Only needed for signed uploads later.       |
| `uploadPreset`       | Unsigned preset. Only needed for browser uploads.       |
| `folder`             | Base folder for every public ID (`gofast-reviews`).     |
| `secureDistribution` | Optional custom image domain.                           |
| `presets`            | Named sizes: `avatar`, `avatarLarge`, `logo`, `brand`, `texture`. |

Images are delivered with `f_auto,q_auto` and a 2× `srcset`; client photos are
face-cropped (`c_fill,g_face`). **Never put the API secret in this project:**
every file here is sent to the browser.

| Image            | Public ID                               | Where it is set                 |
| ---------------- | --------------------------------------- | ------------------------------- |
| Client photo     | `avatars/<name>`                        | `photo` in `reviews.js`         |
| Client logo      | anything you choose                     | `companyLogo` in `reviews.js`   |
| Brand symbol     | `brand/gofast-symbol`                   | `site.config.js`                |
| Globe land mask  | `textures/earth-water`                  | `site.config.js`                |

## Project structure

```
index.html                  Page markup (all sections, in order)
styles/
  tokens.css                Colours, fonts, easing, spacing
  base.css                  Reset, type, utilities, reduced motion
  effects.css               Ambient colour, cursor glow, gold line
  layout.css                Header, sections, footer
  components.css            Buttons, glass, review card, avatar, tag, stars
  sections/                 One file per section
src/
  main.js                   Entry: wires everything together
  config/
    cloudinary.config.js    ← Cloudinary settings (one place)
    site.config.js          Brand, email, countries, globe
  data/
    reviews.js              ← All reviews (edit here)
  core/                     dom helpers, motion, filter store, filtering
  services/cloudinary.js    Cloudinary URL builder
  components/               Review card, avatar, stars (markup)
  effects/                  Smooth scroll, gold line, glow, spotlight, reveal, stars
  sections/                 Rating, logos, controls, stack, wheel,
                            chats, surprise, globe
```

## Editing content

- **Add a review:** add an object to `REVIEWS` in `src/data/reviews.js`. The rating
  counter, country counts, globe labels, logo line and every section update
  on their own.
- **WhatsApp chat:** add a `chat` array to a review
  (`{ from: 'client' | 'team', text, time }`).
- **Email address:** `contact.email` in `src/config/site.config.js`.

## Notes

- Three.js (globe) and Lenis (smooth scroll) load from jsDelivr through the import
  map in `index.html`. If either fails, the page still works: the globe shows a
  calm CSS planet and scrolling falls back to native smooth scrolling.
- Scroll-linked animations live in `src/effects/scrollAnimations.js` (built on
  the small engine in `src/effects/scrollScenes.js`). They only animate
  `transform` and `opacity`, and positions are measured once, not per frame.
- Performance rules: no live backdrop blur (the background animates), heavy
  3D sections skip drawing while off-screen (`content-visibility`), and the
  globe and wheel stop rendering when not on screen.
- Respects “reduce motion” system settings.
- No phone number is shown as text. The WhatsApp button in the header
  (`styles/whatsapp.css`) opens the chat link set in `site.config.js`
  (`contact.whatsapp`).
