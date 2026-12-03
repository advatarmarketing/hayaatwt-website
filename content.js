/* ==========================================================================
   HAYAAT WELFARE TRUST — EVERYTHING THE WEBSITE SAYS, IN ONE FILE.

   Every word, number, link, appeal, photo and phone number on the site comes
   from here. Change it here, save, and the site updates (if `npm run dev` is
   running, the page in your browser refreshes by itself).

   HOW TO EDIT SAFELY
   ------------------
   - Change the words between the quote marks. Leave the quote marks, the
     commas at the ends of lines and the brackets alone.
   - If a sentence needs an apostrophe, that's fine inside "double quotes":
       title: "Sadaqah that doesn't end",
   - Each block in a list is wrapped in { } and followed by a comma. To add an
     appeal, copy a whole { ... }, block, paste it underneath, and change it.
   - If the site stops building after an edit, the message in the terminal
     names the line. Nine times out of ten it's a missing comma or quote.

   THE "TODO" ENTRIES
   ------------------
   Anywhere you see   TODO("...")   is something the charity still has to
   give us. We have NOT made anything up: no charity number, no statistics,
   no beneficiary stories. Until it is filled in:
     - the site shows a small amber "To supply" marker in that spot, so a
       gap is impossible to miss on the page, and
     - `npm run checklist` prints every one of them as a list.
   To fill one in, replace the whole TODO("...") with the real value:
       charityNumber: TODO("Registered charity number"),
   becomes
       charityNumber: "1234567",

   A few TODOs carry an example, written TODO("what it is", example). The
   example is only there so the page has something to lay out; it is still
   marked "To supply" on the page and still listed by the checklist.

   PHOTOS
   ------
   An image is either one of ours — written "/img/name" (see
   scripts/make-images.py for adding one) — or a full web address
   "https://..." pasted from somewhere like Cloudinary. Every photo needs an
   `alt`: one sentence saying what's in it, for people who can't see it.
   The photos in here now are STOCK PLACEHOLDERS (marked stock: true). They
   are not Hayaat's beneficiaries and must be swapped for real photos.
   ========================================================================== */

const TODO = (note, example) => ({ todo: note, example });

export default {

  /* ------------------------------------------------------------------ Site */
  site: {
    name: "Hayaat Welfare Trust",
    shortName: "Hayaat",
    // Hayaat (حياة) means "life". The line under the name in search results.
    tagline: "Giving life to those who need it most",
    description:
      "Hayaat Welfare Trust is a UK Muslim charity delivering emergency relief, winter aid, food and fuel to families in crisis. Give your Sadaqah and Zakat with confidence.",
    // The finished site's address, e.g. "https://www.hayaatwelfare.org.uk".
    // Needed for share previews and Google; leave as is until there is one.
    url: TODO("The website's address once it is live (e.g. https://www.hayaat.org.uk)"),
    charityNumber: TODO("Registered charity number (Charity Commission)"),
    registeredIn: "England and Wales",
    // Shown in the footer copyright line.
    legalName: "Hayaat Welfare Trust",
    founded: TODO("Year the charity was founded"),
  },

  /* --------------------------------------------------------------- Contact */
  contact: {
    // Written as it should appear on the page:
    phone: TODO("Main phone number, as people should see it (e.g. 020 1234 5678)"),
    // International format, digits only, no + or spaces, e.g. "447700900123".
    // This is what makes the WhatsApp button open a chat with you.
    whatsapp: TODO("WhatsApp number in international format, digits only (e.g. 447700900123)"),
    email: TODO("Public contact email address"),
    address: TODO("Office or postal address"),
    hours: TODO("Office / phone hours (e.g. Mon–Fri, 9am–5pm)"),
    // Google Maps → Share → Embed a map → copy only the address inside src="...".
    mapEmbed: TODO("Google Maps embed link for the office"),
  },

  social: {
    instagram: TODO("Instagram page link"),
    facebook: TODO("Facebook page link"),
    tiktok: TODO("TikTok page link"),
    youtube: TODO("YouTube channel link"),
    x: "",                               // leave "" to hide a network
    whatsappCommunity: TODO("WhatsApp Channel or Community invite link"),
  },

  /* -------------------------------------------------------------- Donating
     THE ONE DONATION LINK.

     Every Donate button on the site — the header, the quick-donate bar, each
     appeal card, the Zakat calculator — sends people to ONE address, set here.
     The site never takes payment itself; your donation platform does.

     `link` is a pattern. The parts in {curly brackets} are filled in for each
     button:
        {amount}     the amount chosen, e.g. 50
        {frequency}  "once" or "monthly" (renamed below if your platform wants
                     other words)
        {appeal}     the appeal's short name (its `donateCode` below, or its
                     slug if it has none)

     Different platforms want different patterns. Ask the platform, or try it:
       Donorbox:     https://donorbox.org/YOUR-CAMPAIGN?amount={amount}&recurring={frequency}
       LaunchGood:   (one link per appeal — put each appeal's own link in its `donateLink`)
       Your own:     https://donate.example.org/?amount={amount}&freq={frequency}&fund={appeal}

     If the platform can't take an amount in the link, that's fine — people
     land on the donation page and pick the amount there. Nothing breaks.
  */
  donate: {
    link: TODO("Donation page link from the donation platform, with {amount} {frequency} {appeal} where it accepts them"),
    currency: "GBP",
    symbol: "£",
    // The words your platform expects for one-off and monthly.
    frequencyValues: { once: "once", monthly: "monthly" },
    // The preset buttons. "Other" is always added after these.
    amounts: [10, 25, 50, 100],
    // Which preset is selected when the page opens.
    defaultAmount: 50,
    // Which appeal the quick-donate bar has selected to begin with (a slug from
    // the appeals list below). "general" means "where most needed".
    defaultAppeal: "general",
    // Show the "add 25% with Gift Aid" line. Only true if the charity is
    // registered with HMRC to claim Gift Aid; the donation platform collects
    // the donor's declaration.
    giftAid: TODO("Confirm the charity is registered with HMRC to claim Gift Aid", true),
  },

  /* ----------------------------------------------------- 100% donation policy
     ⚠ PLEASE READ. Only say "100%" if it is exactly true. If card fees or any
     running costs come out of donations, the wording below must say so. The
     Charity Commission and the Fundraising Regulator take this seriously, and
     we must not over-promise on the client's behalf.
  */
  policy: {
    confirmed: TODO("Confirm the charity really operates a 100% donation policy, and how running costs are funded"),
    headline: "100% of your donation reaches the people you give it for",
    short:
      "Every pound you give to an appeal goes to that appeal. Our running costs are covered separately, so your Sadaqah and Zakat arrive whole.",
    points: [
      "Your gift goes to the appeal you chose. Nowhere else.",
      "Zakat is kept apart and given only to those eligible to receive it.",
      "Running costs are met from a separate fund.",
    ],
    // How running costs ARE paid for, said plainly. Shown on the About page.
    howCostsArePaid: TODO("How the charity pays its running costs (e.g. a separate admin fund, trustees, Gift Aid)"),
  },

  /* ----------------------------------------------------------- Navigation */
  nav: [
    { label: "Appeals", href: "/appeals" },
    { label: "Zakat", href: "/zakat" },
    { label: "Get Involved", href: "/get-involved" },
    { label: "About", href: "/about" },
    { label: "News", href: "/news" },
  ],

  footerLinks: {
    give: [
      { label: "All appeals", href: "/appeals" },
      { label: "Donate", href: "/donate" },
      { label: "Zakat calculator", href: "/zakat#calculator" },
      { label: "Monthly giving", href: "/donate?frequency=monthly" },
    ],
    charity: [
      { label: "About us", href: "/about" },
      { label: "Our 100% policy", href: "/about#policy" },
      { label: "Where we work", href: "/about#where" },
      { label: "News", href: "/news" },
      { label: "Get involved", href: "/get-involved" },
      { label: "Contact", href: "/contact" },
    ],
    legal: [
      { label: "Privacy policy", href: TODO("Link to the privacy policy (or we write one together)", "/privacy") },
      { label: "Cookie policy", href: TODO("Link to the cookie policy", "/cookies") },
      { label: "Terms", href: TODO("Link to the terms and conditions", "/terms") },
      { label: "Complaints", href: TODO("Link to the complaints procedure", "/complaints") },
    ],
  },

  /* ------------------------------------------------------------- Zakat
     NISAB — the threshold above which Zakat is due.

     The weights are fixed in Islamic law and never change:
        gold   87.48 grams      silver   612.36 grams
     The PRICE per gram changes every day, so the nisab in pounds has to be
     updated by hand. Check a live price (e.g. the London Bullion Market, or
     your bank) at least once a month, and especially before Ramadan.

     Most UK scholars advise the SILVER standard, because it is lower and so
     more people pay, which benefits the poor. Confirm the charity's position.
  */
  zakat: {
    rate: 0.025,                                   // 2.5%
    standard: TODO("Which nisab standard the charity recommends (silver or gold)", "silver"),
    gold:   { grams: 87.48,  pricePerGram: TODO("Today's gold price per gram in £", 95) },
    silver: { grams: 612.36, pricePerGram: TODO("Today's silver price per gram in £", 1.05) },
    updated: TODO("The date the prices above were last checked", "1 December 2026"),
    // The appeal the "Pay your Zakat" button sends people to.
    appeal: "zakat",
  },

  /* ============================================================ HOMEPAGE
     The words of every section on the homepage, top to bottom.
     In a heading, *stars* round a word put it in the green italic: the one
     or two words that carry the feeling. Use it once per heading at most.
  */
  home: {
    seo: {
      // The page title in Google and on a shared link. Blank = the site name and tagline.
      title: "",
      description: "",
    },

    /* THE HERO — the full-screen slides at the top. Up to three. Each one
       promotes an appeal (a slug from the appeals list below). With one
       slide it simply stays still; with more, they turn every 7 seconds
       and there's a pause button.
         video   optional, a short silent film ("/video/name.mp4"). Plays
                 only after the page has loaded, never on "reduce motion"
                 or a phone's data-saver, and the image shows meanwhile.
         image   always needed: the still behind the film, and the
                 picture used when the film can't play. */
    hero: [
      {
        appeal: "general",
        label: "Hayaat means life",
        heading: "In your hands, a gift becomes *life*.",
        text: "Your Sadaqah and Zakat, carried by hand to families who have lost almost everything.",
        cta: "Donate now",
        video: "/video/hero-hands.mp4",
        image: { src: "/img/hands-tasbih", alt: "Hands holding prayer beads", stock: true },
      },
      {
        appeal: "winter-refugees",
        label: "Winter Appeal",
        heading: "Be the *warmth* in their winter.",
        text: "When the rains reach the tents, a blanket is shelter and a heater is survival.",
        cta: "Keep a family warm",
        video: "/video/winter-fire.mp4",
        image: { src: "/img/winter-fire-wide", alt: "Embers glowing in a small fire at night", stock: true },
      },
      {
        appeal: "fuel-for-lebanon",
        label: "Emergency · Lebanon",
        heading: "Without fuel, a cold night becomes a *dangerous* one.",
        text: "Help us deliver fuel to displaced families: heat for their shelter, a cooked meal, hot water.",
        cta: "Send fuel now",
        image: { src: "/img/family-sunset-wide", alt: "A father holding his young child beside his daughter at sunset", stock: true },
      },
    ],

    /* The bar that overlaps the bottom of the hero (desktop and tablet;
       on a phone the same form is in the bar pinned to the bottom). */
    quickDonate: {
      heading: "Give in seconds",
    },

    /* THE EMERGENCY SPOTLIGHT. Shows the first appeal marked
       `emergency: true`. The picture stays put on a desktop while these
       three steps scroll past it. */
    emergency: {
      label: "Emergency appeal",
      steps: [
        { label: "The need", heading: "Winter does not arrive *gently* in a camp." },
        { label: "Our response", heading: "Our own team delivers, *by hand*." },
        { label: "Your part", heading: "Your Sadaqah *is* the warmth." },
      ],
      // The quick amounts offered in the last step.
      amounts: [25, 50, 100],
      more: "Read the full appeal",
    },

    impact: {
      label: "Our impact",
      heading: "Every number is a *family*.",
      // A line under the numbers saying where they come from and when (builds trust).
      note: TODO("Where the impact figures come from, and up to when (e.g. our distribution records, to Nov 2026)"),
    },

    about: {
      label: "Who we are",
      // This statement fills in, word by word, as you scroll.
      statement:
        "Hayaat Welfare Trust is a UK Muslim charity. We take your Sadaqah and Zakat to families in crisis and deliver it by hand: fuel through the winter, warmth in the camps, and a moment of joy for children who have had too few.",
      text: "Hayaat is the Arabic word for life. It is the name we chose, and the work we are here to do.",
      link: { label: "Our story", href: "/about" },
      image: { src: "/img/family-sunset", alt: "A father holding his young child beside his daughter at sunset", stock: true },
      confirm: "Confirm this description of the charity and its work",
    },

    policy: {
      label: "Our promise",
      link: { label: "Read our donation policy", href: "/about#policy" },
    },

    appeals: {
      label: "Appeals",
      heading: "Choose where your gift *goes*.",
      text: "Every appeal is delivered by our own team. Give once, give monthly, or give your Zakat.",
      link: { label: "See all appeals", href: "/appeals" },
    },

    programmes: {
      label: "Our work",
      heading: "What your Sadaqah *does*.",
    },

    where: {
      label: "Where we work",
      heading: "Wherever the need is *greatest*.",
      text: "Choose a country to see what your giving has done there.",
    },

    stories: {
      label: "Stories",
      heading: "In their own *words*.",
    },

    updates: {
      eventsLabel: "Events",
      eventsHeading: "Come and *join* us.",
      newsLabel: "From the field",
      newsHeading: "Latest *news*.",
    },

    involved: {
      label: "Get involved",
      heading: "Give your time, your voice, your *effort*.",
      cards: [
        {
          title: "Volunteer",
          text: "Pack aid, help at events, and carry the message further. Every pair of hands counts.",
          link: { label: "Volunteer with us", href: "/get-involved#volunteer" },
          image: { src: "/img/child-play", alt: "A young boy playing outside, smiling", stock: true },
        },
        {
          title: "Fundraise",
          text: "Run it, climb it, fast for it, bake for it. Turn your challenge into Sadaqah for others.",
          link: { label: "Start fundraising", href: "/get-involved#fundraise" },
          image: { src: "/img/family-sunset-wide", alt: "A family standing together in an open landscape at sunset", stock: true },
        },
      ],
    },
  },

  /* ---------------------------------------------------- Impact numbers
     The counters on the homepage. Each `value` is a plain number — the site
     adds the commas. `suffix` sits after it ("+", "k" ...).
     Not one of these is known yet, and none has been guessed.
  */
  impact: [
    { value: TODO("Total people helped (a real, countable figure)", 0), suffix: "+", label: "People reached" },
    { value: TODO("Number of countries worked in", 0), suffix: "", label: "Countries" },
    { value: TODO("Number of aid deployments / projects delivered", 0), suffix: "", label: "Deployments delivered" },
    { value: TODO("Years active", 0), suffix: "", label: "Years of service" },
  ],

  /* ---------------------------------------------------------- Appeals
     Each appeal gets its own page at /appeals/<slug>, a card in the grid, and
     an option in every donate dropdown.

       slug        the web address. lowercase-with-dashes, never change it once live
       category    which filter it sits under on the Appeals page, matching the
                   "Our work" cards: "emergency" | "winter" | "food" | "water" |
                   "orphans" | "children" | "zakat" | "sadaqah"
       country     one of the `countries` slugs below, or "" for "many places"
       emergency   true puts it in the big Emergency spotlight on the homepage
                   (only the FIRST one marked true is used)
       zakatEligible  true shows the "Zakat eligible" tag
       donateCode  what {appeal} becomes in the donation link (if your
                   platform has its own codes). Optional.
       donateLink  a whole separate donation link for just this appeal
                   (overrides donate.link above). Optional.

     ⚠ The appeals below are taken from the titles of Hayaat's own posters and
     films (fuel for Lebanon, winter for refugees, the sweets deployment...).
     The words are ours. Every one is marked `confirm` until the charity says
     it is live and correct.
  */
  appeals: [
    {
      slug: "winter-refugees",
      title: "Winter for Refugees",
      kicker: "Winter Appeal",
      summary: "When the rains reach the tents, a blanket is shelter and a heater is survival. Keep a family warm this winter.",
      category: "winter",
      country: "palestine",
      emergency: true,
      zakatEligible: true,
      image: { src: "/img/winter-fire", alt: "Embers glowing in a small fire at night", stock: true },
      // More pictures for the appeal's story (the homepage spotlight uses
      // one per step). Optional.
      gallery: [
        { src: "/img/winter-fire", alt: "Embers glowing in a small fire at night", stock: true },
        { src: "/img/family-sunset", alt: "A father holding his young child beside his daughter at sunset", stock: true },
        { src: "/img/child-play", alt: "A young boy playing outside, smiling", stock: true },
      ],
      story: [
        "Winter does not arrive gently in a camp. It comes through the walls of the tent and up through the ground, and it stays.",
        "Families who have already lost their homes now face months of cold with little more than the clothes they fled in. Children sleep in damp bedding. Parents burn whatever they can find.",
        "Your Sadaqah puts warmth into their hands: blankets, winter clothing, fuel and heaters, delivered by our own team on the ground.",
      ],
      // What each amount provides, as a list of { amount, text }, e.g.
      //   gives: [ { amount: 25, text: "A blanket and winter clothes for one child" } ],
      // Each becomes a button that donates exactly that amount. Real costs only.
      gives: TODO("What each amount buys for this appeal (e.g. £25 = one winter blanket pack) — real costs only", []),
      confirm: "Confirm this appeal, its country and what it delivers",
    },
    {
      slug: "fuel-for-lebanon",
      title: "Fuel for Lebanon",
      kicker: "Emergency",
      summary: "Without fuel there is no heat, no cooked meal and no hot water. Help us deliver fuel to displaced families in Lebanon.",
      category: "emergency",
      country: "lebanon",
      emergency: false,
      zakatEligible: true,
      image: { src: "/img/family-sunset", alt: "A father holding his young child beside his daughter at sunset", stock: true },
      story: [
        "For a family that has fled its home, fuel is the difference between a cold night and a dangerous one.",
        "Our team delivers fuel directly to displaced families, so they can heat their shelter, cook and boil clean water.",
      ],
      gives: TODO("What each amount buys for the fuel appeal — real costs only", []),
      confirm: "Confirm the Lebanon fuel appeal is live",
    },
    {
      slug: "sweets-for-children",
      title: "A Bag of Sweets",
      kicker: "For the children",
      summary: "A small gift can carry a great deal of joy. Bring a smile to a child who has had too few of them.",
      category: "children",
      country: "lebanon",
      emergency: false,
      zakatEligible: false,
      image: { src: "/img/child-play", alt: "A young boy playing outside, smiling", stock: true },
      story: [
        "Relief is not only food and shelter. For a child who has lived through displacement, a moment of ordinary happiness matters too.",
        "Our sweets deployments bring gift bags to children in the camps, delivered by hand.",
      ],
      gives: TODO("What each amount buys for the sweets deployment — real costs only", []),
      confirm: "Confirm the sweets deployment appeal and its wording",
    },
    {
      slug: "jordan-deployment",
      title: "Jordan Deployment",
      kicker: "On the ground",
      summary: "Our team is travelling to Jordan to deliver aid by hand. Send your Sadaqah with them.",
      category: "emergency",
      country: "jordan",
      emergency: false,
      zakatEligible: true,
      image: { src: "/img/family-sunset-wide", alt: "A family standing together in an open landscape at sunset", stock: true },
      story: [
        "Every deployment is planned around what families tell us they need, and delivered by volunteers who see the need with their own eyes.",
      ],
      gives: TODO("What the Jordan deployment will deliver, and when", []),
      confirm: "Confirm the dates and purpose of the Jordan deployment",
    },
    {
      slug: "zakat",
      title: "Pay Your Zakat",
      kicker: "Zakat",
      summary: "Fulfil the third pillar of Islam with confidence. Your Zakat is kept separate and reaches only those eligible to receive it.",
      category: "zakat",
      country: "",
      emergency: false,
      zakatEligible: true,
      image: { src: "/img/hands-tasbih", alt: "Hands holding prayer beads", stock: true },
      story: [
        "Zakat purifies wealth and lifts those in need. We hold it in a separate fund and distribute it only to the categories set out in the Qur'an.",
      ],
      gives: [],
      confirm: "Confirm how Zakat funds are separated and distributed",
    },
    {
      slug: "general",
      title: "Where Most Needed",
      kicker: "Sadaqah",
      summary: "Let your Sadaqah go where it can do the most good, the moment a need arises.",
      category: "sadaqah",
      country: "",
      emergency: false,
      zakatEligible: false,
      image: { src: "/img/hands-tasbih", alt: "Hands holding prayer beads", stock: true },
      story: [
        "Some needs cannot wait for an appeal to be written. A general donation lets us respond the same day a crisis begins.",
      ],
      gives: [],
      confirm: "Confirm the charity has a general (where most needed) fund",
    },
  ],

  /* ---------------------------------------------------------- Our work
     The programme cards. `stat` is the headline number on each card.
  */
  programmes: [
    { key: "emergency", title: "Emergency relief", text: "Fast, practical aid when disaster or conflict strikes.", stat: TODO("Emergency relief headline figure (e.g. families reached)"), confirm: "Confirm this programme" },
    { key: "winter", title: "Winter and fuel", text: "Blankets, clothing, heaters and fuel for the coldest months.", stat: TODO("Winter programme headline figure"), confirm: "Confirm this programme" },
    { key: "food", title: "Food", text: "Food parcels and hot meals for families who have run out.", stat: TODO("Food programme headline figure"), confirm: "Confirm this programme" },
    { key: "water", title: "Water", text: "Clean water, the Sadaqah Jariyah that keeps on giving.", stat: TODO("Water programme headline figure"), confirm: "Confirm the charity runs water projects" },
    { key: "orphans", title: "Orphans", text: "Care and support for children who have lost a parent.", stat: TODO("Orphans programme headline figure"), confirm: "Confirm the charity runs an orphans programme" },
    { key: "children", title: "Joy for children", text: "Gifts and moments of happiness for children in the camps.", stat: TODO("Children's programme headline figure"), confirm: "Confirm this programme" },
  ],

  /* ---------------------------------------------------- Where we work
     Each country gets a button on the map selector and a panel of figures.
  */
  countries: [
    {
      slug: "palestine", name: "Palestine",
      text: TODO("One or two sentences on Hayaat's work in Palestine"),
      stats: [
        { value: TODO("A real figure for Palestine (e.g. families reached)"), label: "Families reached" },
        { value: TODO("A second real figure for Palestine"), label: "Deployments" },
      ],
      confirm: "Confirm Hayaat works in Palestine",
    },
    {
      slug: "lebanon", name: "Lebanon",
      text: TODO("One or two sentences on Hayaat's work in Lebanon"),
      stats: [
        { value: TODO("A real figure for Lebanon"), label: "Families reached" },
        { value: TODO("A second real figure for Lebanon"), label: "Deployments" },
      ],
      confirm: "Confirm Hayaat works in Lebanon",
    },
    {
      slug: "jordan", name: "Jordan",
      text: TODO("One or two sentences on Hayaat's work in Jordan"),
      stats: [
        { value: TODO("A real figure for Jordan"), label: "Families reached" },
        { value: TODO("A second real figure for Jordan"), label: "Deployments" },
      ],
      confirm: "Confirm Hayaat works in Jordan",
    },
  ],

  /* ---------------------------------------------------------- Stories
     REAL case studies only, with the family's permission. Leave the list
     empty and the section simply doesn't appear. The shape of one:
       { name: "Umm Ahmad, Lebanon", quote: "...", image: { src, alt }, appeal: "fuel-for-lebanon" },
  */
  stories: [],

  /* ---------------------------------------------------------- Events
       { title, date: "2027-01-24", time: "7pm", place, text, link, image: { src, alt } },
     Past events disappear from the homepage by themselves.
  */
  events: [],

  /* ---------------------------------------------------------- News
     Each article gets a page at /news/<slug>.
       { slug, title, date: "2026-12-01", summary, image: { src, alt }, body: ["paragraph", "paragraph"] },
  */
  news: [
    /* An EXAMPLE, so the article page can be seen and checked. `draft: true`
       means it is built at /news/example-article but hidden from Google,
       from the News page and from the homepage. Delete it once there are
       real articles, or copy it as the starting point for the first one. */
    {
      slug: "example-article",
      draft: true,
      title: "Example: how a news article looks",
      date: "2026-12-01",
      summary: "This is a sample article showing the layout. It is not published anywhere and will not be listed until it is replaced with real news.",
      image: { src: "/img/family-sunset-wide", alt: "A family standing together in an open landscape at sunset", stock: true },
      // The appeal this article points readers to. Optional.
      appeal: "winter-refugees",
      body: [
        "Each item in this list becomes one paragraph. Write the way you would speak to a supporter: what happened, where, who was helped, and what comes next.",
        "Keep names and faces only where the family has given permission. A sentence in their own words, if they are happy to share it, says more than any description.",
        "End with what the reader can do: give to the appeal, share it, or join a deployment.",
      ],
    },
  ],

  /* ---------------------------------------------------------- Team */
  team: [],   // { name, role, image: { src, alt } }

  /* ---------------------------------------------------------- Newsletter
     Where the signup form sends the email address. Mailchimp, Brevo etc. each
     give a "form action" link. Until there is one, the form opens an email.
  */
  newsletter: {
    action: TODO("Newsletter signup form link (from Mailchimp, Brevo or similar)"),
  },

  /* ---------------------------------------------------------- Forms
     WHERE THE CONTACT AND VOLUNTEER FORMS SEND WHAT PEOPLE TYPE.

     A website on its own can't send email. A small form service does it:
     Formspree (formspree.io), Basin (usebasin.com) or similar. Make a free
     form there, and it gives you a link like https://formspree.io/f/abcd1234
     — paste it here. Messages then arrive in the charity's inbox.

     Until a link is here, the forms are shown but say plainly, when sent,
     that they aren't connected yet, so nobody's message is lost silently.
  */
  forms: {
    contact: TODO("Form link for the contact form (e.g. from Formspree or Basin)"),
    volunteer: TODO("Form link for the volunteer sign-up form (e.g. from Formspree or Basin)"),
  },

  /* ============================================================ OTHER PAGES
     The words on each page other than the homepage. Same rules: *stars*
     put a word in the green italic.
  */
  pages: {

    /* /appeals — every appeal, with filters */
    appeals: {
      seo: { title: "Appeals", description: "Every open Hayaat Welfare Trust appeal: emergency relief, winter aid, fuel, and joy for children. Give your Sadaqah or Zakat in seconds." },
      label: "Our appeals",
      heading: "Choose where your gift *goes*.",
      text: "Every appeal is delivered by our own team. Give once, give monthly, or give your Zakat.",
      // Shown when a filter has no appeals in it.
      empty: "There is no open appeal here right now. A gift to Where Most Needed reaches the next need the moment it arises.",
      // The names of the filter buttons. Only the ones with an appeal in them appear.
      categories: {
        emergency: "Emergency", winter: "Winter", food: "Food", water: "Water",
        orphans: "Orphans", children: "Children", zakat: "Zakat", sadaqah: "Sadaqah",
      },
    },

    /* /appeals/<slug> — the page for one appeal (the same words on each) */
    appeal: {
      donateHeading: "Give to this appeal",
      givesHeading: "What your gift can do",
      storyHeading: "The appeal",
      shareHeading: "Share this appeal",
      shareText: "Every share reaches someone who might give. Send it to family, friends, or your masjid group.",
      moreHeading: "Other *appeals*",
    },

    /* /zakat — the explainer and the calculator */
    zakat: {
      seo: { title: "Zakat calculator", description: "Work out your Zakat in a minute with our calculator, then pay it to families in need. Today's nisab, explained simply." },
      label: "Zakat",
      heading: "Fulfil your Zakat with *confidence*.",
      text: "Zakat is the third pillar of Islam: a set share of your wealth, given each year to those in need. Work out what you owe, then let us carry it to them.",
      basics: [
        {
          title: "What is Zakat?",
          text: "An obligation on every eligible Muslim: 2.5% of the wealth you have held for a full lunar year. It purifies what remains and lifts those who have least.",
        },
        {
          title: "Who must pay?",
          text: "An adult Muslim whose savings and assets, after debts that are due, have stayed above the nisab for one lunar year.",
        },
        {
          title: "The nisab",
          text: "The threshold that makes Zakat due: the value of 87.48g of gold or 612.36g of silver. Because prices move, the nisab in pounds changes every day.",
        },
        {
          title: "When is it due?",
          text: "One lunar year after your wealth first reached the nisab: your Zakat anniversary. Many people pay in Ramadan, when the reward of every good deed is multiplied.",
        },
      ],
      recipientsHeading: "Who Zakat is for",
      // The eight groups named in the Qur'an (Surah at-Tawbah, 9:60).
      recipients: [
        "The poor", "The needy", "Those who administer Zakat", "Those whose hearts are to be reconciled",
        "Those in bondage", "Those in debt", "In the cause of Allah", "The stranded traveller",
      ],
      calculator: {
        label: "Calculator",
        heading: "Work out your *Zakat*.",
        text: "Enter what you have today, in pounds. Leave anything that doesn't apply empty. Nothing you type leaves this page.",
        assetsHeading: "What you own",
        assets: [
          { key: "cash", label: "Cash at home and in bank accounts", hint: "Current, savings and ISA accounts." },
          { key: "gold", label: "Gold", hint: "Its value today. Scholars differ on jewellery worn regularly; ask yours.", grams: "gold" },
          { key: "silver", label: "Silver", hint: "Its value today.", grams: "silver" },
          { key: "investments", label: "Shares and investments", hint: "Their value today. For long-term shares, many scholars use only the company's zakatable assets." },
          { key: "business", label: "Business stock and cash", hint: "Goods for sale, and money held by the business." },
          { key: "owed", label: "Money owed to you", hint: "Loans you expect to be repaid." },
          { key: "other", label: "Other savings", hint: "Including money set aside for a purpose, such as a house deposit." },
        ],
        liabilitiesHeading: "What you owe now",
        liabilities: [
          { key: "debts", label: "Debts and bills due now", hint: "Rent, bills and repayments due now (not a whole mortgage or a whole loan)." },
        ],
        resultHeading: "Your Zakat",
        disclaimer: "This calculator is a guide. Scholars differ on some assets, such as jewellery, pensions and long-term debts. If your situation is complicated, please ask a scholar you trust.",
        cta: "Pay my Zakat",
      },
      faqs: [
        {
          q: "Can I pay my Zakat monthly?",
          a: "Many scholars permit paying Zakat in advance in instalments, as long as the full amount has been paid by your Zakat anniversary. Choose Monthly when you give.",
        },
        {
          q: "Is Gift Aid added to Zakat?",
          a: "If you are a UK taxpayer, Gift Aid adds 25% to your gift at no cost to you. The Gift Aid is extra from HMRC, so it doesn't count towards your Zakat, but it does reach the people you are helping.",
          // Only shown if the charity can claim Gift Aid (donate.giftAid above).
          needsGiftAid: true,
        },
        {
          q: "How does Hayaat handle my Zakat?",
          a: "Your Zakat is kept separate from all other donations and given only to people eligible to receive it.",
          confirm: "Confirm how Zakat funds are held and distributed",
        },
        {
          q: "I missed Zakat in past years. What should I do?",
          a: "Work out what was due for each missed year as best you can and pay it as soon as you are able. A scholar can help you estimate it.",
        },
      ],
    },

    /* /donate — where every Donate button can land */
    donate: {
      seo: { title: "Donate", description: "Give your Sadaqah or Zakat to Hayaat Welfare Trust, once or every month." },
      label: "Donate",
      heading: "Your gift, *in their hands*.",
      text: "Choose an amount, how often, and where it goes. It takes less than a minute.",
      formHeading: "Make your donation",
      // A plain, true reassurance: the payment happens on the donation
      // platform's page, never on this website.
      secure: "You'll finish on our donation platform's secure checkout. This website never sees or stores your card details.",
      waysHeading: "Ways to *give*",
      ways: [
        { title: "Sadaqah", text: "Voluntary charity, given at any time, in any amount. Every act of kindness is Sadaqah.", appeal: "general", icon: "heart" },
        { title: "Zakat", text: "Your obligatory 2.5%, kept separate and given only to those eligible.", appeal: "zakat", icon: "shield", link: { label: "Calculate your Zakat", href: "/zakat#calculator" } },
        { title: "Sadaqah Jariyah", text: "Ongoing charity whose reward continues long after you give, like a well or a school.", appeal: "general", icon: "drop" },
        { title: "Give monthly", text: "A small regular gift lets us plan ahead and respond faster when a crisis begins.", appeal: "general", icon: "calendar", monthly: true },
      ],
      bankHeading: "Prefer a bank transfer?",
      bank: TODO("Bank details for direct donations (account name, sort code, account number, and a reference to use) — or remove this"),
    },

    /* /get-involved */
    involved: {
      seo: { title: "Get involved", description: "Volunteer, fundraise, or come to an event with Hayaat Welfare Trust." },
      label: "Get involved",
      heading: "Give your time, your voice, your *effort*.",
      text: "Not every gift is money. Hands, hours and a few shared words carry aid just as far.",
      volunteer: {
        label: "Volunteer",
        heading: "Lend a *hand*.",
        text: "Tell us a little about yourself and what you'd like to do. We'll be in touch about the next opportunity near you.",
        roles: [
          "Packing and sorting aid",
          "Helping at events and fundraisers",
          "Sharing our appeals online",
          "Bringing your professional skills",
        ],
        confirm: "Confirm the volunteer roles on offer",
        formHeading: "Sign up to volunteer",
      },
      fundraise: {
        label: "Fundraise",
        heading: "Turn your challenge into *Sadaqah*.",
        text: "Run it, climb it, fast for it, bake for it. However you raise it, every pound goes to the appeal you choose.",
        ideas: [
          { title: "Take on a challenge", text: "A run, a hike or a cycle, sponsored by everyone who knows you." },
          { title: "Fundraise in Ramadan", text: "Make the month count twice: set a target and share it with family." },
          { title: "Mark a milestone", text: "Ask for donations instead of gifts for a birthday, wedding or Eid." },
          { title: "At school, work or the masjid", text: "Bake sales, dress-down days and collections all add up." },
        ],
        steps: [
          { title: "Choose your appeal", text: "Pick the cause your fundraising will support." },
          { title: "Set up your page", text: "Make your own fundraising page in a few minutes." },
          { title: "Share it", text: "Send it to family, friends and colleagues, and tell them why it matters." },
        ],
        // The fundraising platform where supporters make their own page
        // (e.g. a LaunchGood, JustGiving or GoFundMe charity link).
        link: TODO("Link where supporters can start their own fundraising page for Hayaat"),
        linkLabel: "Start fundraising",
      },
      events: {
        label: "Events",
        heading: "Come and *join* us.",
        empty: "No events are announced right now. Join our WhatsApp community to hear about the next one first.",
      },
    },

    /* /about */
    about: {
      seo: { title: "About us", description: "Who Hayaat Welfare Trust is, how we work, and our 100% donation policy." },
      label: "About us",
      heading: "Hayaat means *life*.",
      text: "A UK Muslim charity carrying your Sadaqah and Zakat, by hand, to families who have lost almost everything.",
      storyLabel: "Our story",
      storyHeading: "Why we *began*.",
      story: TODO("The charity's story in its own words: who started it, when, and why (two or three short paragraphs)"),
      valuesLabel: "What we stand for",
      valuesHeading: "Four promises we *keep*.",
      values: [
        { title: "Amanah", text: "Your gift is a trust. We treat every pound as if it were placed in our hands by the person it is meant for." },
        { title: "Dignity", text: "Every family is met with respect: help offered the way we would want it offered to our own." },
        { title: "By hand", text: "Our own team delivers on the ground, so we know your gift arrived and who it reached." },
        { title: "Openness", text: "We show you where your money went, with updates from every deployment." },
      ],
      valuesConfirm: "Confirm these values describe how the charity works",
      policyLabel: "Our 100% donation policy",
      whereLabel: "Where we work",
      teamLabel: "Our team",
      teamHeading: "The people behind *Hayaat*.",
      registrationHeading: "A registered charity",
    },

    /* /news */
    news: {
      seo: { title: "News", description: "Updates from the field: where your donations went and who they reached." },
      label: "News",
      heading: "From the *field*.",
      text: "Where your gifts went, who they reached, and what comes next.",
      empty: "No news has been posted yet. Join our newsletter or WhatsApp community to hear from the next deployment.",
      moreHeading: "More *news*",
    },

    /* /contact */
    contact: {
      seo: { title: "Contact us", description: "Get in touch with Hayaat Welfare Trust by phone, WhatsApp, email or our contact form." },
      label: "Contact",
      heading: "We'd love to *hear* from you.",
      text: "A question about an appeal, your Zakat, or volunteering? Send a message and we'll reply as soon as we can.",
      formHeading: "Send us a message",
      subjects: ["A general question", "My donation", "Zakat", "Volunteering", "Fundraising", "Something else"],
      whatsappHeading: "Quickest on WhatsApp",
      whatsappText: "Message us on WhatsApp for a reply during office hours.",
      // The words WhatsApp pre-fills when someone taps the button.
      whatsappMessage: "Assalamu alaikum, I have a question about Hayaat Welfare Trust.",
      mapHeading: "Find us",
      privacy: "We only use your details to reply to you. We never share them.",
    },
  },
};
