export const nav = [
  { label: "Profile", href: "#profile" },
  { label: "Projects", href: "#projects" },
  { label: "Skills", href: "#skills" },
  { label: "Interests", href: "#interests" },
  { label: "Contact", href: "#contact" },
];

export const profile = {
  name: "Aaron Wulkan",
  subtitle: "Full Stack Developer | Creative Problem Solver",
  title: "About me",
  paragraphs: [
    "Hey! I'm Aaron, a 17-year-old developer from Männedorf, Switzerland. I attend IMS Hottingen Zürich and I'm passionate about building cool web applications and solving problems with code.",
    "I speak German (C2) and English (C1), and I'm constantly learning new technologies. When I'm not coding, I'm exploring new frameworks and experimenting with full-stack development. I love collaborating on projects and creating things that actually matter.",
  ],
};

export const minisIntro =
  "Each project comes with a small preview you can try right here. They only show one idea with sample data. The full products are behind the links.";

export const projects = {
  vitrine: {
    name: "Vitrine",
    summary:
      "Wardrobe and resale profit tracker that shows what each piece cost, what it sold for and what platform fees took, as an installable mobile-first web app.",
    live: { href: "https://vitrine-livid-rho.vercel.app", label: "Live Demo", full: "Open the full app" },
    repo: "https://github.com/im24a-wulkana/Vitrine",
    note: "Sample prices in CHF.",
  },
  onerail: {
    name: "OneRail",
    summary:
      "Second-hand search engine that queries 5 selling platforms at once and sorts every listing into a single, price-ordered feed, with more platforms on the way.",
    live: { href: "https://onerail-six.vercel.app", label: "Live Demo", full: "Open the full app" },
    repo: "https://github.com/im24a-wulkana/OneRail",
    note: "Sample listings. Click a platform to leave it out.",
  },
  rampaws: {
    name: "Rampaws",
    summary:
      "3D arena brawler for up to four animal fighters with absurd weapons, against bots or online. All game graphics are generated in the browser.",
    live: { href: "https://rampaws.vercel.app", label: "Play Now", full: "Play the full game" },
    note: "Move with WASD, look around with the mouse, click to attack. C and F are special moves, Q and E dodge, Space jumps. Escape pauses and frees the mouse.",
    touchNote: "Drag on the left side to move and on the right side to look around. Your fighter turns to the closest opponent and attacks on its own. Tap the two buttons for special moves.",
  },
  choerblidle: {
    name: "Chörblidle",
    summary:
      "Daily price guessing game with real Migros products: everyone gets the same item each day and guesses its price in francs, plus an endless mode with points and a highscore.",
    live: { href: "https://choerblidle.vercel.app/", label: "Play Now", full: "Play the full game" },
    repo: "https://github.com/im24a-wulkana/choerblidle",
    note: "Sample products and prices.",
  },
  portfolio: {
    name: "Portfolio",
    summary: "Personal portfolio with projects and their GitHub repos, contact details and more.",
    repo: "https://github.com/im24a-wulkana/Portfolio",
  },
};

export const skills = [
  { name: "Languages", items: ["TypeScript", "JavaScript", "Python", "Java"] },
  { name: "Frameworks", items: ["Next.js", "React", "Tailwind CSS", "Flask"] },
  { name: "Databases", items: ["MySQL", "PostgreSQL", "MongoDB"] },
  { name: "Tools", items: ["Git & GitHub", "Docker", "Vercel", "Neon"] },
  { name: "Certificates", items: ["Abacus Anwender 2026", "Hackathon 2026"] },
];

export const store = {
  title: "Clothing Store",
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
