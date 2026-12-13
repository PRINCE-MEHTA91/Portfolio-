import {
  Binary,
  Blocks,
  Bot,
  Braces,
  Brain,
  Code2,
  Cpu,
  Database,
  Eye,
  FileCode2,
  Flame,
  GitBranch,
  Github,
  Globe,
  HardDrive,
  KeyRound,
  Layers,
  Network,
  Palette,
  Radio,
  ScanFace,
  SearchCode,
  Send,
  Server,
  Sparkles,
  Table2,
  Terminal,
  Workflow,
  Zap,
  type LucideIcon,
} from "lucide-react";

export type LayerId =
  | "languages"
  | "frontend"
  | "backend"
  | "database-tools"
  | "ai-ml"
  | "core-cs";

export interface SkillNode {
  id: string;
  name: string;
  layerId: LayerId;
  icon: LucideIcon;
}

export interface NeuralLayer {
  id: LayerId;
  index: number;
  label: string;
  shortLabel: string;
  accentHex: string;
  secondaryHex: string;
  ringClass: string;
  bgGradient: string;
  badgeClass: string;
  glowStyle: string;
  nodes: SkillNode[];
}

export interface NeuralEdge {
  id: string;
  source: string;
  target: string;
  ambientPulse?: boolean;
}

export const NEURAL_LAYERS: NeuralLayer[] = [
  {
    id: "languages",
    index: 1,
    label: "Programming Languages",
    shortLabel: "Languages",
    accentHex: "#38bdf8",
    secondaryHex: "#3b82f6",
    ringClass: "border-sky-400/50 hover:border-sky-300",
    bgGradient: "from-sky-500/25 via-blue-600/20 to-indigo-600/25",
    badgeClass: "bg-sky-500/15 border-sky-400/30 text-sky-300",
    glowStyle: "0 0 22px rgba(56, 189, 248, 0.35)",
    nodes: [
      { id: "cpp", name: "C++", layerId: "languages", icon: Terminal },
      { id: "javascript", name: "JavaScript", layerId: "languages", icon: Braces },
      { id: "python", name: "Python", layerId: "languages", icon: Code2 },
      { id: "java", name: "Java", layerId: "languages", icon: Cpu },
      { id: "typescript", name: "TypeScript", layerId: "languages", icon: FileCode2 },
    ],
  },
  {
    id: "frontend",
    index: 2,
    label: "Frontend Development",
    shortLabel: "Frontend",
    accentHex: "#a78bfa",
    secondaryHex: "#8b5cf6",
    ringClass: "border-violet-400/50 hover:border-violet-300",
    bgGradient: "from-violet-500/25 via-purple-600/20 to-fuchsia-600/25",
    badgeClass: "bg-violet-500/15 border-violet-400/30 text-violet-300",
    glowStyle: "0 0 22px rgba(167, 139, 250, 0.35)",
    nodes: [
      { id: "react", name: "React.js", layerId: "frontend", icon: Blocks },
      { id: "nextjs", name: "Next.js", layerId: "frontend", icon: Globe },
      { id: "html", name: "HTML", layerId: "frontend", icon: Code2 },
      { id: "css", name: "CSS", layerId: "frontend", icon: Palette },
      { id: "tailwind", name: "Tailwind CSS", layerId: "frontend", icon: Sparkles },
    ],
  },
  {
    id: "backend",
    index: 3,
    label: "Backend Development",
    shortLabel: "Backend",
    accentHex: "#34d399",
    secondaryHex: "#14b8a6",
    ringClass: "border-emerald-400/50 hover:border-emerald-300",
    bgGradient: "from-emerald-500/25 via-teal-600/20 to-cyan-600/25",
    badgeClass: "bg-emerald-500/15 border-emerald-400/30 text-emerald-300",
    glowStyle: "0 0 22px rgba(52, 211, 153, 0.35)",
    nodes: [
      { id: "nodejs", name: "Node.js", layerId: "backend", icon: Server },
      { id: "expressjs", name: "Express.js", layerId: "backend", icon: Workflow },
      { id: "nestjs", name: "NestJS", layerId: "backend", icon: Layers },
      { id: "rest-apis", name: "REST APIs", layerId: "backend", icon: Globe },
      { id: "jwt", name: "JWT Authentication", layerId: "backend", icon: KeyRound },
      { id: "socketio", name: "Socket.IO", layerId: "backend", icon: Radio },
    ],
  },
  {
    id: "database-tools",
    index: 4,
    label: "Database & Tools",
    shortLabel: "DB & Tools",
    accentHex: "#fbbf24",
    secondaryHex: "#f97316",
    ringClass: "border-amber-400/50 hover:border-amber-300",
    bgGradient: "from-amber-500/25 via-orange-500/20 to-yellow-600/25",
    badgeClass: "bg-amber-500/15 border-amber-400/30 text-amber-300",
    glowStyle: "0 0 22px rgba(251, 191, 36, 0.35)",
    nodes: [
      { id: "postgresql", name: "PostgreSQL", layerId: "database-tools", icon: Database },
      { id: "mysql", name: "MySQL", layerId: "database-tools", icon: Table2 },
      { id: "redis", name: "Redis", layerId: "database-tools", icon: Zap },
      { id: "typeorm", name: "TypeORM", layerId: "database-tools", icon: Layers },
      { id: "prisma", name: "Prisma", layerId: "database-tools", icon: Database },
      { id: "git", name: "Git", layerId: "database-tools", icon: GitBranch },
      { id: "github", name: "GitHub", layerId: "database-tools", icon: Github },
      { id: "postman", name: "Postman", layerId: "database-tools", icon: Send },
    ],
  },
  {
    id: "ai-ml",
    index: 5,
    label: "AI & Machine Learning",
    shortLabel: "AI & ML",
    accentHex: "#f472b6",
    secondaryHex: "#ec4899",
    ringClass: "border-pink-400/50 hover:border-pink-300",
    bgGradient: "from-pink-500/25 via-rose-500/20 to-purple-600/25",
    badgeClass: "bg-pink-500/15 border-pink-400/30 text-pink-300",
    glowStyle: "0 0 22px rgba(244, 114, 182, 0.35)",
    nodes: [
      { id: "ml", name: "Machine Learning", layerId: "ai-ml", icon: Brain },
      { id: "dl", name: "Deep Learning", layerId: "ai-ml", icon: Network },
      { id: "nn", name: "Neural Networks", layerId: "ai-ml", icon: Workflow },
      { id: "tensorflow", name: "TensorFlow", layerId: "ai-ml", icon: Flame },
      { id: "keras", name: "Keras", layerId: "ai-ml", icon: Layers },
      { id: "opencv", name: "OpenCV", layerId: "ai-ml", icon: Eye },
      { id: "mediapipe", name: "MediaPipe", layerId: "ai-ml", icon: ScanFace },
      { id: "mobilenetv2", name: "MobileNetV2", layerId: "ai-ml", icon: Cpu },
      { id: "genai", name: "Generative AI", layerId: "ai-ml", icon: Sparkles },
      { id: "rag", name: "RAG", layerId: "ai-ml", icon: SearchCode },
      { id: "gemini-api", name: "Gemini API", layerId: "ai-ml", icon: Bot },
    ],
  },
  {
    id: "core-cs",
    index: 6,
    label: "Core Computer Science",
    shortLabel: "Core CS",
    accentHex: "#818cf8",
    secondaryHex: "#6366f1",
    ringClass: "border-indigo-400/50 hover:border-indigo-300",
    bgGradient: "from-indigo-500/25 via-blue-600/20 to-violet-600/25",
    badgeClass: "bg-indigo-500/15 border-indigo-400/30 text-indigo-300",
    glowStyle: "0 0 22px rgba(129, 140, 248, 0.35)",
    nodes: [
      { id: "dsa", name: "Data Structures & Algorithms", layerId: "core-cs", icon: Binary },
      { id: "oops", name: "OOPs", layerId: "core-cs", icon: Blocks },
      { id: "dbms", name: "DBMS", layerId: "core-cs", icon: Database },
      { id: "os", name: "Operating Systems", layerId: "core-cs", icon: HardDrive },
      { id: "cn", name: "Computer Networks", layerId: "core-cs", icon: Network },
    ],
  },
];

const RAW_CONNECTIONS: ReadonlyArray<readonly [string, string, boolean?]> = [
  // Layer 1 -> Layer 2 & 3 & 5 & 6
  ["javascript", "html", true],
  ["javascript", "css"],
  ["javascript", "react", true],
  ["javascript", "tailwind"],
  ["typescript", "react"],
  ["typescript", "nextjs", true],
  ["typescript", "tailwind"],
  ["typescript", "nestjs"],
  ["python", "rest-apis"],
  ["python", "ml", true],
  ["python", "dl"],
  ["python", "opencv"],
  ["cpp", "dsa", true],
  ["cpp", "oops"],
  ["cpp", "os"],
  ["java", "oops"],
  ["java", "dbms"],
  ["java", "cn"],

  // Layer 2 -> Layer 3
  ["html", "rest-apis"],
  ["css", "rest-apis"],
  ["tailwind", "nodejs"],
  ["react", "nodejs", true],
  ["react", "expressjs"],
  ["react", "socketio"],
  ["nextjs", "nodejs"],
  ["nextjs", "nestjs", true],
  ["nextjs", "jwt"],

  // Layer 3 -> Layer 4
  ["nodejs", "postgresql", true],
  ["nodejs", "redis"],
  ["nodejs", "git"],
  ["expressjs", "mysql"],
  ["expressjs", "postman", true],
  ["expressjs", "postgresql"],
  ["nestjs", "typeorm"],
  ["nestjs", "prisma", true],
  ["nestjs", "postgresql"],
  ["rest-apis", "postman"],
  ["rest-apis", "github"],
  ["jwt", "redis"],
  ["jwt", "postgresql"],
  ["socketio", "redis", true],
  ["socketio", "github"],

  // Layer 4 -> Layer 5 & 6
  ["postgresql", "ml"],
  ["postgresql", "rag", true],
  ["postgresql", "dbms"],
  ["mysql", "ml"],
  ["mysql", "dbms"],
  ["redis", "genai"],
  ["redis", "rag"],
  ["redis", "os"],
  ["typeorm", "gemini-api"],
  ["typeorm", "dbms"],
  ["prisma", "gemini-api"],
  ["prisma", "dbms"],
  ["git", "tensorflow", true],
  ["git", "opencv"],
  ["github", "keras"],
  ["github", "mediapipe"],
  ["github", "genai", true],
  ["postman", "dl"],
  ["postman", "nn"],
  ["postman", "mobilenetv2"],
  ["postman", "gemini-api"],

  // Layer 5 -> Layer 6
  ["ml", "dsa", true],
  ["dl", "dsa"],
  ["dl", "os"],
  ["nn", "dsa"],
  ["nn", "oops", true],
  ["tensorflow", "os"],
  ["keras", "oops"],
  ["opencv", "dsa"],
  ["mediapipe", "oops"],
  ["mobilenetv2", "os", true],
  ["genai", "cn", true],
  ["rag", "dbms"],
  ["gemini-api", "cn"],
];

export const NEURAL_EDGES: NeuralEdge[] = RAW_CONNECTIONS.map(
  ([source, target, ambientPulse]) => ({
    id: `${source}->${target}`,
    source,
    target,
    ambientPulse: Boolean(ambientPulse),
  })
);

export const NODE_LOOKUP: Record<string, SkillNode & { layer: NeuralLayer }> =
  Object.fromEntries(
    NEURAL_LAYERS.flatMap((layer) =>
      layer.nodes.map((node) => [node.id, { ...node, layer }])
    )
  );

export function getConnectedNodeIds(nodeId: string): Set<string> {
  const connected = new Set<string>([nodeId]);
  for (const edge of NEURAL_EDGES) {
    if (edge.source === nodeId) connected.add(edge.target);
    if (edge.target === nodeId) connected.add(edge.source);
  }
  return connected;
}
