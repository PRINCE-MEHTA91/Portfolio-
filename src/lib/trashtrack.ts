export const TRASHTRACK_LINKS = {
  github: "https://github.com/PRINCE-MEHTA91/TrashTrack-AI",
  demo: "https://trash-track-ai.vercel.app/",
  detailPage: "/projects/trashtrack-ai",
} as const;

export const TRASHTRACK_CARD = {
  title: "TrashTrack AI",
  subtitle: "AI-Powered Smart Waste Management and Civic Complaint Platform",
  description:
    "An AI-powered smart waste management platform that connects citizens, waste collection workers, and municipal authorities to streamline waste reporting, intelligent prioritization, and collection tracking.",
  tech: [
    "React.js",
    "Node.js",
    "Express.js",
    "PostgreSQL",
    "PostGIS",
    "Redis",
    "Python",
    "MobileNetV2",
    "JWT",
    "Leaflet",
  ],
  github: TRASHTRACK_LINKS.github,
  demo: TRASHTRACK_LINKS.demo,
  detailPage: TRASHTRACK_LINKS.detailPage,
  gradient: "from-emerald-600 via-teal-600 to-cyan-600",
  featured: true,
  badges: ["Full Stack", "AI / CV", "Geospatial"],
  showActionButtons: true,
};
