# Hayaat Welfare Trust — website

The charity website for Hayaat Welfare Trust. It uses the motion system and polish of the Taiba Islamic Centre site, a donation-first structure, and Hayaat's own green brand.

**Where it's up to:**

| Stage | What | Status |
|---|---|---|
| 1 | Setup, colours and fonts, motion system, the style guide | ✅ Done |
| 2 | The homepage | ✅ Done |
| 3 | The other pages (Appeals, Zakat, Donate, Get Involved, About, News, Contact) | ✅ Done |

**What's left is the charity's information, not building work.** Run `npm run checklist` (below) for the full list. Until those items are filled in, the site shows amber "To supply" markers, so it isn't ready to go public yet.

### The pages

| Address | What's on it |
|---|---|
| `/` | The homepage |
| `/appeals` | Every appeal, with filter buttons. `/appeals?category=winter` and `/appeals?country=lebanon` open already filtered |
| `/appeals/winter-refugees` | One page per appeal, made automatically from each appeal in `content.js` |
| `/zakat` | What Zakat is, today's nisab, and the calculator (`/zakat#calculator`) |
| `/donate` | The donation form. `/donate?appeal=zakat&frequency=monthly&amount=25` opens with those already chosen |
| `/get-involved` | Volunteer (with a sign-up form), fundraise, events |
| `/about` | Story, values, the 100% policy (`/about#policy`), where we work (`/about#where`), team, registration |
| `/news` | The news list, plus one page per article (`/news/...`) |
| `/contact` | WhatsApp, the contact details, a contact form and a map |
| `/foundations` | The style guide (hidden from Google) |

---

## See the site on your computer

You need **Node.js** installed. It's already on this Mac, because the Taiba site uses it.

**The first time only**, open the Terminal app and type these two lines, pressing Enter after each:

```bash
cd ~/Documents/Hayaat/website
```

```bash
npm install
```

**Every time after that:**

```bash
cd ~/Documents/Hayaat/website
```

```bash
npm run dev
```

Then open **http://localhost:4321** in your browser.

- The style guide, with every colour, button and animation, is at **http://localhost:4321/foundations**.
- Leave the Terminal window open while you work. When you save a change, the page in your browser refreshes by itself.
- To stop the site, click in the Terminal window and press **Ctrl + C**.
- If it says *"already running"*, it's already on. Just open the address above.

---

## Changing the words, numbers and links

**Everything the site says is in one file: `content.js`.** That includes every heading, appeal, statistic, phone number, link, photo and the Zakat nisab values. You never need to touch any other file to change the content.

Open `content.js` in any text editor (TextEdit works, but VS Code is nicer). The top of the file explains how to edit it safely. In short:

- Change the words **between the quote marks**. Leave the quotes, commas and brackets alone.
- To add an appeal, copy a whole `{ ... },` block, paste it underneath, and change it.
- If the site stops working after an edit, the Terminal names the line with the problem. It's almost always a missing comma or quote mark.

### The "To supply" markers

We have **not made anything up**: no charity number, no statistics, no beneficiary stories. Anything the charity still needs to give us is written in `content.js` like this:

```js
charityNumber: TODO("Registered charity number (Charity Commission)"),
```

On the website it shows as a small amber **TO SUPPLY** marker, so a gap can't hide. Hover over a marker to see exactly what's needed.

To fill one in, replace the whole `TODO("...")` with the real value:

```js
charityNumber: "1234567",
```

### News articles

Each article in `content.js` → `news` gets its own page. There's one **example article** marked `draft: true`: it has a page at `/news/example-article` so you can see the layout, but it's hidden from Google, from the News page and from the homepage. Delete it once there's real news, or copy it as a starting point.

### The checklist for the client

```bash
npm run checklist
```

This lists everything still missing or needing the charity's OK. It also saves the list as **`CLIENT-CHECKLIST.md`**, which you can send to the client as it is. When the list is empty, the site is ready to go live.

---

## The donate buttons

The site **never takes payment itself.** Every Donate button sends people to the charity's own donation platform (Donorbox, LaunchGood, Enthuse and so on). There is **one** donation link, set in `content.js` under `donate.link`.

The link can include the choices the visitor made:

```js
link: "https://donorbox.org/hayaat?amount={amount}&recurring={frequency}&fund={appeal}",
```

`{amount}`, `{frequency}` and `{appeal}` are filled in for each button. Whether the platform actually uses them depends on the platform; if it doesn't, people just pick the amount on the donation page. **Until a link is set, pressing Donate shows a message saying so** rather than pretending.

---

## The contact and volunteer forms

A website on its own can't send email, so the two forms send through a small free form service such as **Formspree** (formspree.io) or **Basin** (usebasin.com):

1. Make a free account there and create a form. Use the charity's email address, so messages go to the charity.
2. It gives you a link like `https://formspree.io/f/abcd1234`.
3. Paste it into `content.js` under `forms` → `contact` (and make a second form for `volunteer`).

Until a link is there, the forms are shown, but pressing Send says plainly that the form isn't connected yet, so nobody's message is lost without anyone knowing. The newsletter box in the footer works the same way, using `newsletter.action` (from Mailchimp, Brevo or similar).

---

## Adding photos

There are two ways:

1. **Paste a full image link**, for example from Cloudinary, straight into `content.js`:
   `image: { src: "https://res.cloudinary.com/...", alt: "What's in the photo" }`
2. **Use a photo from your computer.** Install Pillow once:

   ```bash
   python3 -m pip install pillow
   ```

   Then run this, replacing the path and name:

   ```bash
   python3 scripts/make-images.py ~/Desktop/photo.jpg winter-tents --crop 4:5
   ```

   That makes three web-ready sizes in `public/img/`. In `content.js` you then write `src: "/img/winter-tents"`.

Every photo needs an `alt`: one sentence saying what's in it, for people who can't see it.

⚠ **The photos on the site now are stock placeholders**, taken from the Pexels clips in `Client Work/Hayaat/external Broll`. They are *not* Hayaat beneficiaries and are marked `stock: true`. The checklist lists every one. Hayaat's Instagram downloads and the AI-generated posters were deliberately **not** used.

---

## The logo and icons

`public/brand/logo-original.png` is the logo we were given. Running

```bash
python3 scripts/make-brand.py
```

rebuilds everything from it: the badge in the header, the browser-tab icon, the phone home-screen icons and the share picture (`og-default.png`).

**We only have a 200 × 200 px copy of the logo.** It looks fine at the sizes the site uses, but the large icons and the share picture are a little soft. A big PNG or an SVG from the client fixes that: drop it in as `logo-original.png` and run the command again.

---

## How the site is built (for whoever works on it next)

It uses the **same stack as the Taiba site**: plain HTML, CSS and JavaScript, with **GSAP + ScrollTrigger** and **Lenis** copied into `public/vendor/`. There's no framework.

**One difference from Taiba:** the pages are built into real HTML files rather than put together in the browser. When an appeal is shared on WhatsApp or Facebook, the preview card is read straight from the page's HTML, so every appeal needs its own real page to get its own preview. Google also reads real pages best.

```
content.js            ← all the words. The only file you normally edit.
src/
  layout.mjs          the frame round every page: head, top bar, header, menu, footer, mobile donate bar
  pages/*.mjs         one file per page; each returns that page's middle part
  lib/html.mjs        helpers: safe text, the TODO markers, donation links, pictures, icons
  lib/components.mjs  shared pieces: quick-donate form, appeal card, page banner, share buttons
public/               copied into the site as is
  css/styles.css      the design system: colours, type, buttons, header, footer, motion
  css/sections.css    the homepage sections (also used on other pages)
  css/pages.css       the other pages
                      (the build joins all three into one small file, css/site.css)
  js/site.js          everything that moves or can be pressed
  img/  brand/  vendor/
scripts/
  build.mjs           content.js + src/ → dist/   (npm run build; Vercel runs this)
  dev.mjs             the local preview with auto-refresh (npm run dev)
  checklist.mjs       the "still to supply" list (npm run checklist)
  make-images.py      photo → three WebP sizes
  make-brand.py       logo → badge, icons, share picture
  vendor.mjs          copies GSAP and Lenis into public/vendor after npm install
dist/                 the finished site. Generated; never edit it.
```

### The motion system

The motion is carried over from Taiba and extended. It uses **transform and opacity only**, so it stays smooth at 60 frames a second, and **every effect has a "just show it" fallback**.

You add an effect by putting an attribute in the HTML:

| Attribute | What it does |
|---|---|
| `data-reveal` | Fades in as it scrolls into view. Use it for photos. |
| `data-reveal="text"` | Fades in and rises 24px. Use it for copy, labels and buttons. |
| `data-reveal="rise"` | Fades in and rises 56px from 98% size, more slowly. Use it for cards and panels. |
| `data-reveal="lines"` | A heading revealed **line by line** from behind a mask. |
| `data-reveal="curtain"` | A picture uncovered by a panel drawing back while the photo settles. |
| `data-reveal="rule"` | A short line that draws itself from the left. |
| `data-parallax="0.12"` | A photo that drifts against the scroll (desktop only). |
| `data-count="12500"` | A number that counts up once when seen. |
| `data-magnetic` | A button that leans towards the mouse (desktop only). |
| `data-thread` | Taiba's gold line between sections, drawn by the scroll. |
| `data-story` + `data-story-step` | Sticky storytelling: the photo holds while the steps scroll past. |
| `data-scrub-words` | A statement that fills in word by word as you scroll (homepage "Who we are"). |
| `data-scrub-zoom` | A photo that eases from 115% to 100% through its section (desktop only). |
| `data-hero` | The homepage slides: 7 seconds each, with pause, previous/next, swipe, and films that only play after the page has loaded. |
| `role="tablist"` | Real tabs, with arrow keys (the "Where we work" countries). |

How the timing works:

- Siblings arrive one after another, 0.08s apart.
- Almost everything uses one easing curve, Taiba's `--ease`. Arrivals use the gentler `--ease-out`.
- Nothing bounces.

The safety rules:

- **Reduced motion:** if a visitor's device asks for less motion, nothing is ever hidden or moved.
- **Phones** get the reveals and counters, but not the smooth scrolling, parallax or magnetic buttons. Those 117 KB of libraries are only downloaded on a desktop with a mouse, the same rule as Taiba.
- **Failsafes:** if the script fails to load, a timer in the `<head>` un-hides everything after 4 seconds. If the reveal code never gets a reply from the browser, everything is shown after 1.5 seconds.

### Colours

The colours were measured off the logo: `#44D62C` (the hands) and `#14400D` (the leaves). White text on the bright green fails the readability test (1.96:1), so **green buttons always have deep-green lettering** (6.2:1). Every pairing is listed with its contrast figure at `/foundations` and in `public/css/styles.css`.

---

## Speed and accessibility

Measured with Google Lighthouse on phone settings, the scores were:

- **Speed:** 94–100 on every page.
- **Accessibility, best practice and SEO:** 100 on every page.

The example news article scores lower on SEO only because it is deliberately hidden from Google.

Re-check after big changes, especially new photos: always add them with `make-images.py` (above), never as huge original files.

---

## Putting it online

The site is hosted on **Vercel**, which is free for a site like this. `vercel.json` already tells Vercel how to build it. You do this once; after that, every saved change goes live by itself.

**Before you start**, fill in at least `donate.link`, `site.url` and `site.charityNumber` in `content.js`. Then work through the rest of `CLIENT-CHECKLIST.md`.

### 1. Put the folder on GitHub

1. Make a free account at **github.com** if you don't have one.
2. Install **GitHub Desktop** (desktop.github.com) and sign in.
3. In GitHub Desktop choose **File → Add Local Repository**, and pick `~/Documents/Hayaat/website`.
4. Click **Publish repository**. Leave **"Keep this code private"** ticked, then click **Publish**.

### 2. Connect it to Vercel

1. Go to **vercel.com** and sign up **with your GitHub account**.
2. Click **Add New → Project**, find `website` (or whatever you called it), and click **Import**.
3. Change nothing on the next screen and click **Deploy**. After about a minute you get a working address like `hayaat-website.vercel.app`.

### 3. Add the charity's domain

1. In the project on Vercel, go to **Settings → Domains**.
2. Type the domain (e.g. `hayaat.org.uk`) and click **Add**.
3. Vercel shows one or two records to add at whoever the domain was bought from (GoDaddy, 123-reg, Namecheap and so on). Copy them in exactly. It can take from a few minutes to a few hours to start working.
4. Put the final address in `content.js` as `site.url` (e.g. `"https://www.hayaat.org.uk"`). That switches on the Google sitemap and full share previews.

### After that: changing the live site

1. Edit `content.js` and check it with `npm run dev`.
2. In GitHub Desktop, type a short note about what changed (bottom left) and click **Commit to main**.
3. Click **Push origin**.

Vercel rebuilds and the live site updates within a minute or two. If an edit breaks the build, Vercel keeps the previous version live and shows the error in the project's **Deployments** list.
