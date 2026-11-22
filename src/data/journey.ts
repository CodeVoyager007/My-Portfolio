export type MilestoneType =
  | "hackathon"
  | "event"
  | "achievement"
  | "education"
  | "certification"
  | "writing";

export interface MilestoneLink {
  label: string;
  href: string;
  kind?: "certificate" | "live" | "source" | "other";
}

export interface Milestone {
  /** Shown on the card, e.g. "Oct 15–18, 2026". */
  date: string;
  /** Used for the year groups. */
  year: number;
  title: string;
  /** First type is the card's label; every type is used by the filters. */
  types: MilestoneType[];
  /** Result badge. Only use a placement when there is a certificate or post that proves it. */
  result?: string;
  /** "win" gets the highlighted badge style. */
  resultTier?: "win" | "standard";
  location?: string;
  description: string;
  tags: string[];
  image?: { src: string; alt: string };
  links?: MilestoneLink[];
}

export const typeLabels: Record<MilestoneType, string> = {
  hackathon: "Hackathon",
  event: "Event",
  achievement: "Achievement",
  education: "Education",
  certification: "Certification",
  writing: "Writing",
};

export const milestones: Milestone[] = [
  {
    date: "Nov 14–15, 2026",
    year: 2026,
    title: "NASA Space Apps Challenge 2026",
    types: ["hackathon"],
    result: "Participant",
    location: "Karachi on-site, then virtual",
    description:
      "Built First Footprints with team Trio WildCards: a 3D junior astronaut mission trainer that runs in the browser, with an AI mission controller (NOVA) and Mars terrain built from real NASA Gale Crater elevation data. I worked on the game systems, AI, 3D world and integration.",
    tags: ["NASA Space Apps", "Three.js", "Next.js", "Gemini", "Game dev"],
    image: { src: "/images/first-footprints-portfolio.webp", alt: "First Footprints game start screen" },
    links: [
      { label: "Play the game", href: "https://first-footprint-game.vercel.app/", kind: "live" },
      { label: "Certificate", href: "/certificates/nasa_space_apps_2026.pdf", kind: "certificate" },
    ],
  },
  {
    date: "Oct 30 – Nov 1, 2026",
    year: 2026,
    title: "Global Summit on Digital Literacy & Leadership 2026",
    types: ["event"],
    result: "Participant",
    location: "Online",
    description:
      "Took part in the three-day online summit run by the National Youth Leadership Programme (NYLP) on digital literacy, leadership and youth empowerment.",
    tags: ["NYLP", "Digital literacy", "Leadership"],
    links: [
      { label: "Certificate", href: "/certificates/nylp_digital_literacy_summit_2026.webp", kind: "certificate" },
    ],
  },
  {
    date: "Oct 15–18, 2026",
    year: 2026,
    title: "NYLP x AI Hackathon 2026: Building AI Products",
    types: ["hackathon", "achievement"],
    result: "3rd Place",
    resultTier: "win",
    description:
      "Won 3rd place with team Logic Legends for Yaadon ki Baithak: an AI agent that listens to grandparents' stories in Urdu and turns them into an illustrated family storybook with their real voice inside.",
    tags: ["Yaadon ki Baithak", "AI agents", "Next.js", "FastAPI", "Gemini"],
    image: { src: "/images/yaadon-ki-baithak-portfolio.webp", alt: "Yaadon ki Baithak storybook app" },
    links: [
      { label: "Live app", href: "https://yaadon-ki-baithak.vercel.app/", kind: "live" },
      { label: "Winner certificate", href: "/certificates/nylp_ai_hackathon_2026_3rd_place.webp", kind: "certificate" },
    ],
  },
  {
    date: "Oct 11, 2026",
    year: 2026,
    title: "Women Tech Quest 2026: Build with AI",
    types: ["hackathon"],
    result: "Participant",
    description:
      "Took part in the Women Tech Quest 2026 Build with AI track with Bill Decoder, an AI-assisted analysis workspace for uploaded data and documents. The prototype explores how model-generated answers can be presented with tables, charts, and sources people can inspect.",
    tags: ["Women Tech Quest", "Bill Decoder", "Python", "FastAPI", "Gemini"],
    links: [
      { label: "Certificate", href: "/certificates/wtq-2026-certificate-ayesha-mughal.pdf", kind: "certificate" },
      { label: "LinkedIn posts about my work", href: "https://www.linkedin.com/in/ayeshaintech/recent-activity/all/", kind: "other" },
    ],
  },
  {
    date: "Oct 3, 2026",
    year: 2026,
    title: "Alibaba Cloud AI Hackathon Pakistan 2026",
    types: ["hackathon"],
    result: "Presented",
    location: "NASTP Karachi",
    description:
      "Presented SpeakUp Coach at the Karachi Regional Technical Evaluation. The project offers AI-powered interview preparation and coaching, and the event brought together builders working on practical AI products.",
    tags: ["Alibaba Cloud", "SpeakUp Coach", "AI", "Karachi"],
    links: [
      { label: "Verify certificate", href: "https://aihackathon.cognix-pk.com/certificate/Z553-NWSD-ZTMN", kind: "certificate" },
    ],
  },
  {
    date: "June 2026",
    year: 2026,
    title: "Stanford Code in Place 2026 Graduation",
    types: ["education"],
    description:
      "Completed the Stanford CS106A curriculum in the Experienced Student track, building interactive software applications in Python.",
    tags: ["Python", "Stanford CS106A", "Software engineering", "Algorithms"],
    links: [
      { label: "Certificate", href: "/certificates/stanford_code_in_place_2026_completion.pdf", kind: "certificate" },
    ],
  },
  {
    date: "June 2026",
    year: 2026,
    title: "Google Cloud and Generative AI Badges",
    types: ["certification"],
    description:
      "Earned more than 1,060 points and verified credentials across AI agents, Google ADK, Cloud Run, LLMs, and Generative AI on Google Cloud Skills Boost.",
    tags: ["Google Cloud", "Generative AI", "LLMs", "AI agents", "Google ADK"],
    links: [{ label: "See certificates", href: "/certifications", kind: "certificate" }],
  },
  {
    date: "May 2026",
    year: 2026,
    title: "National AI Competition",
    types: ["hackathon"],
    description:
      "Built an AI heritage and history application, deployed on Google Cloud Run with Gemini API, Google ADK, and a vector RAG pipeline.",
    tags: ["Gemini API", "Google ADK", "RAG", "Google Cloud Run", "Next.js"],
  },
  {
    date: "April 2026",
    year: 2026,
    title: "Stanford Code in Place 2026 Acceptance",
    types: ["education"],
    description: "Accepted into Stanford Code in Place and placed directly into the Experienced Student track.",
    tags: ["Python", "Stanford", "Algorithms"],
  },
  {
    date: "April 2026",
    year: 2026,
    title: "1.4M+ Cumulative Views on Medium",
    types: ["writing"],
    description:
      "Reached more than 1.4 million cumulative Medium views, publishing articles on AI development for In Plain English.",
    tags: ["Technical writing", "Medium", "AI", "Python"],
  },
  {
    date: "March 2026",
    year: 2026,
    title: "Ramadan Prompting Nights: Top 5 of 317",
    types: ["achievement"],
    result: "Top 5 / 317",
    resultTier: "win",
    description:
      "Placed in the top five among 317 participants for multi-step agentic prompt design and LLM benchmark accuracy.",
    tags: ["Prompt engineering", "LLMs", "Agentic workflows"],
    links: [
      { label: "Certificate", href: "/certificates/ramadan_prompting_nights_challenge_completion_certificate.pdf", kind: "certificate" },
    ],
  },
  {
    date: "April 2025 – Present",
    year: 2025,
    title: "Technical Writer at In Plain English",
    types: ["writing"],
    description:
      "Joined Artificial Intelligence in Plain English on Medium as a regular technical writer, creating practical guides for a global developer audience.",
    tags: ["Writing", "Python", "JavaScript", "AI agents"],
  },
];
