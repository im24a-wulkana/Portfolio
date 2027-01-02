// The hints only show in the menu on phones
export const nav = [
  { label: "Projects", href: "#projects", hint: "Vitrine, OneRail, Rampaws and more" },
  { label: "Experience", href: "#experience", hint: "Clothing store with two friends" },
  { label: "About", href: "#about", hint: "Internship, school and languages" },
  { label: "Skills", href: "#skills", hint: "Languages, frameworks, certificates" },
];

export const profile = {
  name: "Aaron Wulkan",
  subtitle: "IMS student and developer in Zürich",
  goal: "Looking for a one-year internship from August 2027",
  title: "About me",
  paragraphs: [
    "I’m a 17-year-old developer from Männedorf, Switzerland. I build web applications, from a tracker for resale profit to a 3D game that runs in the browser.",
    "I like building things with other people: I built Rampaws with a teammate, and I run a clothing store with two friends.",
  ],
  facts: [
    { name: "Looking for", text: "One-year internship in the Zürich area, from August 2027" },
    { name: "School", text: "IMS (Informatikmittelschule) Hottingen, Zürich" },
    { name: "Languages", text: "German (C2), English (C1), French (B1)" },
  ],
};

export const minisIntro =
  "Each project comes with a small preview you can try right here. They only show one idea with sample data. The full products are behind the links.";

export const projects = {
  vitrine: {
    name: "Vitrine",
    summary:
      "Wardrobe and resale profit tracker that shows what each piece cost, what it sold for and what platform fees took, as an installable mobile-first web app.",
    // The demo is read-only and opens without signing in
    live: { href: "https://vitrinenoir.vercel.app/demo", label: "Live demo", full: "Open the full app" },
    repo: "https://github.com/im24a-wulkana/Vitrine",
    stack: ["TypeScript", "Next.js", "React", "PostgreSQL", "Tailwind CSS"],
    points: [
      "Accounts are kept apart by the database itself: every query runs under a restricted role, so PostgreSQL only returns rows that belong to the signed-in person.",
      "The public demo is read-only at the same level. The database refuses any change, not just the buttons.",
      "Installs like an app. Private pages are never stored on the device for offline use.",
    ],
    note: "Sample prices in CHF",
  },
  onerail: {
    name: "OneRail",
    summary:
      "Second-hand search engine that queries 5 selling platforms at once and sorts every listing into a single, price-ordered feed, with more platforms on the way.",
    live: { href: "https://onerail-six.vercel.app", label: "Live demo", full: "Open the full app" },
    repo: "https://github.com/im24a-wulkana/OneRail",
    stack: ["TypeScript", "Next.js", "React", "PostgreSQL", "Tailwind CSS"],
    points: [
      "Every platform answers in its own format. All of them are searched at the same time and turned into one kind of listing.",
      "If a platform fails or takes longer than 8 seconds, the search carries on without it.",
      "Platforms return many loose matches, so a scoring step sorts out unrelated results. Japanese titles are translated and prices converted.",
    ],
    note: "Sample listings. Click a platform to leave it out.",
  },
  rampaws: {
    name: "Rampaws",
    summary:
      "3D arena brawler for up to four animal fighters with absurd weapons, against bots or online. All game graphics are generated in the browser.",
    live: { href: "https://rampaws.vercel.app", label: "Play now", full: "Play the full game" },
    stack: ["JavaScript", "Three.js", "Node.js", "WebSocket", "PostgreSQL"],
    points: [
      "Team project by two people. I built the four-player arena, the first-person view, the weapon collection, Gun Game and the highlight replay.",
      "Online, players only send their inputs. The server runs the match and decides every hit, so changing your own copy of the game gives no advantage.",
      "The same rules run in the browser against bots and on the server online.",
    ],
    note: "Move with WASD, look around with the mouse, click to attack. C and F are special moves, Q and E dodge, Space jumps. Escape pauses and frees the mouse.",
    touchNote: "Drag on the left side to move and on the right side to look around. Your fighter turns to the closest opponent and attacks on its own. Tap the two buttons for special moves.",
  },
  choerblidle: {
    name: "Chörblidle",
    summary:
      "Daily price guessing game with real Migros products: everyone gets the same item each day and guesses its price in francs, plus an endless mode with points and a highscore.",
    live: { href: "https://choerblidle.vercel.app/", label: "Play now", full: "Play the full game" },
    repo: "https://github.com/im24a-wulkana/choerblidle",
    stack: ["TypeScript", "Next.js", "React", "Tailwind CSS"],
    points: [
      "Works without a server or account: the product of the day is calculated from the date, so everyone gets the same one.",
      "The day changes at midnight Swiss time, wherever you play.",
      "Guesses are compared in whole Rappen, which avoids rounding errors with decimal prices.",
    ],
    note: "Sample products and prices",
  },
  portfolio: {
    name: "Portfolio",
    summary: "This site: five projects with their code and a preview of each one you can try on the page.",
    repo: "https://github.com/im24a-wulkana/Portfolio",
    stack: ["JavaScript", "Next.js", "React", "CSS"],
    points: [
      "Built with only Next.js and React. The page and every preview are custom components, without a UI library.",
      "The Rampaws preview runs the real game code. It only loads when you scroll near it, so the page opens faster.",
      "The live stats are fetched on the server, so the Riot API key never reaches the browser.",
    ],
  },
};

export const skills = [
  { name: "Languages", items: ["TypeScript", "JavaScript", "Python", "Java"] },
  { name: "Frameworks", items: ["Next.js", "React", "Tailwind CSS", "Flask"] },
  { name: "Databases", items: ["MySQL", "PostgreSQL", "MongoDB"] },
  { name: "Tools", items: ["Git & GitHub", "Docker", "Vercel", "Neon"] },
  { name: "Certificates", items: ["Abacus Anwender 2026", "Hackathon 2026", "DELF B1 French 2026"] },
];

export const store = {
  title: "Clothing store",
  text: "International second-hand designer store run with 2 friends, with a selection of old Dior Homme, Saint Laurent Paris, Celine and more.",
  href: "https://www.instagram.com/untilfourever",
  pieces: [
    {
      src: "/store/glitter-jeans.jpg",
      label: 'Dior Homme AW05 "In The Morning" Glitter Jeans',
      href: "https://www.instagram.com/p/DZ0fX5LiCCK/",
    },
    {
      src: "/store/leopard-jacket.jpg",
      label: 'Saint Laurent SS16 "Surf Sound" Leopard Contrast Panel Leather Jacket',
      href: "https://www.instagram.com/p/DbL1xFVCFkl/",
    },
    {
      src: "/store/suede-boots.jpg",
      label: 'Dior AW07 "Navigate" Dark Brown Suede Boots',
      href: "https://www.instagram.com/p/DaN84OQCJih/",
    },
  ],
};

export const contact = {
  email: "aaronwulkan.dev@gmail.com",
  links: [
    { label: "GitHub", href: "https://github.com/im24a-wulkana" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/aaron-wulkan/" },
  ],
};
