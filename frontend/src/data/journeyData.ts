export interface JourneyFloor {
  index: number;
  floorLabel: string;
  title: string;
  subtitle: string;
  sectionHref: string;
  anchorId: string;
  accentHex: string;
  /** World coordinates of balcony inside the open Gothic atrium */
  pos: [number, number, number];
  /** Y rotation so balcony & door face into the open atrium */
  facingY: number;
  wall: "back" | "left" | "right";
}

export const JOURNEY_FLOORS: JourneyFloor[] = [
  {
    index: 0,
    floorLabel: "FLOOR 0",
    title: "The Great Hall",
    subtitle: "Home",
    sectionHref: "/",
    anchorId: "home",
    accentHex: "#F6D28B",
    pos: [-6.4, 0, -4.4],
    facingY: 0,
    wall: "back",
  },
  {
    index: 1,
    floorLabel: "FLOOR 1",
    title: "Student Records",
    subtitle: "About",
    sectionHref: "/about",
    anchorId: "about",
    accentHex: "#C9A45C",
    pos: [6.4, 0.4, -4.4],
    facingY: 0,
    wall: "back",
  },
  {
    index: 2,
    floorLabel: "FLOOR 2",
    title: "The Enchanted Library",
    subtitle: "Projects",
    sectionHref: "/projects",
    anchorId: "projects",
    accentHex: "#E8C176",
    pos: [-9.2, 3.0, 0.8],
    facingY: Math.PI / 2,
    wall: "left",
  },
  {
    index: 3,
    floorLabel: "FLOOR 3",
    title: "Chamber of Knowledge",
    subtitle: "Skills",
    sectionHref: "/skills",
    anchorId: "skills",
    accentHex: "#B8C7DF",
    pos: [0.0, 3.4, -4.4],
    facingY: 0,
    wall: "back",
  },
  {
    index: 4,
    floorLabel: "FLOOR 4",
    title: "The Pensieve",
    subtitle: "Experience",
    sectionHref: "/experience",
    anchorId: "experience",
    accentHex: "#8BB4D9",
    pos: [9.2, 3.9, 0.8],
    facingY: -Math.PI / 2,
    wall: "right",
  },
  {
    index: 5,
    floorLabel: "FLOOR 5",
    title: "Hall of Achievements",
    subtitle: "Certificates",
    sectionHref: "/achievements",
    anchorId: "achievements",
    accentHex: "#D4AF63",
    pos: [-6.4, 6.4, -4.4],
    facingY: 0,
    wall: "back",
  },
  {
    index: 6,
    floorLabel: "FLOOR 6",
    title: "The Enchanted Scroll",
    subtitle: "Resume",
    sectionHref: "/resume",
    anchorId: "resume",
    accentHex: "#9B86D4",
    pos: [6.4, 6.8, -4.4],
    facingY: 0,
    wall: "back",
  },
  {
    index: 7,
    floorLabel: "FLOOR 7",
    title: "The Owlery",
    subtitle: "Contact",
    sectionHref: "/contact",
    anchorId: "contact",
    accentHex: "#F6D28B",
    pos: [0.0, 9.5, -4.4],
    facingY: 0,
    wall: "back",
  },
];

export const MAGIC_TECH_TRACKS = [
  "Java",
  "Spring Boot",
  "Node.js",
  "SQL",
  "REST APIs",
  "Databases",
  "Python",
  "JavaScript",
] as const;

export type MagicTech = (typeof MAGIC_TECH_TRACKS)[number];

export function matchesTech(text: string | string[] | undefined | null, tech: string): boolean {
  if (!text) return false;
  const hay = Array.isArray(text) ? text.join(" ").toLowerCase() : text.toLowerCase();
  const needle = tech.toLowerCase();
  if (needle === "sql") {
    return /\b(sql|mysql|postgresql|postgres|sqlite)\b/i.test(hay);
  }
  if (needle === "databases") {
    return /\b(sql|mysql|postgresql|postgres|mongodb|firebase|firestore|database|databases|hibernate)\b/i.test(hay);
  }
  if (needle === "rest apis") {
    return /\b(rest|api|apis|restful|setu api)\b/i.test(hay);
  }
  if (needle === "java") {
    return /\bjava\b/i.test(hay);
  }
  return hay.includes(needle);
}
