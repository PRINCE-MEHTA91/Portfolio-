"use client";

import React, { useState } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import {
  Github,
  ExternalLink,
  ChevronLeft,
  ChevronDown,
  Code2,
  Database,
  Zap,
  Shield,
  Users,
  MessageSquare,
  CheckCircle2,
  Server,
  Layers,
  Globe,
  MapPin,
  Camera,
  Bell,
  Brain,
  UserCheck,
  Map,
  Activity,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { TRASHTRACK_CARD, TRASHTRACK_LINKS } from "@/lib/trashtrack";

/* ─────────────────────────── data ─────────────────────────── */

const techStack = {
  Frontend: [
    { name: "React 18", color: "from-cyan-400 to-blue-500" },
    { name: "JavaScript", color: "from-yellow-400 to-amber-500" },
    { name: "Leaflet", color: "from-emerald-400 to-green-600" },
  ],
  Backend: [
    { name: "Node.js", color: "from-green-400 to-emerald-600" },
    { name: "Express.js", color: "from-gray-400 to-slate-600" },
    { name: "Python", color: "from-blue-400 to-indigo-600" },
    { name: "JWT Authentication", color: "from-amber-400 to-orange-500" },
  ],
  "Database & Caching": [
    { name: "PostgreSQL", color: "from-blue-400 to-indigo-600" },
    { name: "PostGIS", color: "from-teal-400 to-cyan-600" },
    { name: "Redis (Upstash)", color: "from-rose-400 to-red-600" },
  ],
  "AI / ML": [
    { name: "MobileNetV2", color: "from-emerald-400 to-teal-600" },
    { name: "TensorFlow / Keras", color: "from-orange-400 to-amber-600" },
    { name: "Computer Vision", color: "from-violet-400 to-purple-600" },
  ],
  Deployment: [
    { name: "Vercel", color: "from-slate-400 to-slate-700" },
    { name: "Render", color: "from-purple-400 to-indigo-600" },
  ],
};

const roleDashboards = [
  {
    icon: Users,
    role: "Citizens",
    gradient: "from-emerald-500 to-teal-600",
    description:
      "Submit waste complaints with images and GPS coordinates, monitor real-time complaint status, and receive progress notifications.",
  },
  {
    icon: MapPin,
    role: "Waste Collection Workers",
    gradient: "from-teal-500 to-cyan-600",
    description:
      "Manage availability status, view nearby assigned complaints on interactive maps, and submit GPS-tagged completion verification photos.",
  },
  {
    icon: Shield,
    role: "Municipal Administrators",
    gradient: "from-cyan-500 to-blue-600",
    description:
      "Approve and manage collection workers, monitor interactive Leaflet maps, and oversee AI-prioritized civic waste resolution.",
  },
];

const features = [
  {
    icon: Brain,
    title: "AI-Based Waste Detection",
    gradient: "from-emerald-500 to-teal-600",
    description: "Image-based waste classification using MobileNetV2.",
  },
  {
    icon: MapPin,
    title: "Location-Based Complaints",
    gradient: "from-teal-500 to-cyan-600",
    description:
      "Citizens can submit waste complaints with images and GPS coordinates.",
  },
  {
    icon: UserCheck,
    title: "Smart Worker Assignment",
    gradient: "from-cyan-500 to-blue-600",
    description:
      "Find nearby available waste collection workers based on location.",
  },
  {
    icon: Users,
    title: "Role-Based Dashboards",
    gradient: "from-violet-500 to-indigo-600",
    description:
      "Separate dashboards for Citizens, Workers, and Municipal Administrators.",
  },
  {
    icon: Activity,
    title: "Real-Time Complaint Tracking",
    gradient: "from-sky-500 to-blue-600",
    description: "Monitor complaint status and progress.",
  },
  {
    icon: Shield,
    title: "Worker Management",
    gradient: "from-amber-500 to-orange-600",
    description:
      "Admin approval, availability status, and workforce management.",
  },
  {
    icon: Sparkles,
    title: "AI-Based Priority Scoring",
    gradient: "from-rose-500 to-pink-600",
    description:
      "Prioritize complaints using severity, distance, and nearby important locations.",
  },
  {
    icon: Camera,
    title: "Completion Verification",
    gradient: "from-lime-500 to-emerald-600",
    description:
      "Workers submit completion photos with GPS coordinates.",
  },
  {
    icon: Map,
    title: "Interactive Maps",
    gradient: "from-indigo-500 to-purple-600",
    description: "Display complaints and worker locations using Leaflet.",
  },
  {
    icon: Bell,
    title: "Notifications and Updates",
    gradient: "from-yellow-500 to-amber-600",
    description: "Keep users informed about complaint progress.",
  },
];

const architectureSteps = [
  {
    label: "React 18 & Leaflet",
    sublabel: "Role-Based UI & Interactive Geospatial Maps",
    icon: Globe,
    color: "from-cyan-400 to-blue-500",
  },
  {
    label: "Node.js & Express.js",
    sublabel: "REST APIs, Worker Assignment & JWT Auth",
    icon: Server,
    color: "from-emerald-400 to-teal-600",
  },
  {
    label: "Python & MobileNetV2",
    sublabel: "TensorFlow/Keras Waste Classification & Priority Scoring",
    icon: Code2,
    color: "from-violet-400 to-purple-600",
  },
  {
    label: "PostgreSQL & PostGIS",
    sublabel: "Relational Records & Spatial Proximity Queries",
    icon: Database,
    color: "from-blue-400 to-indigo-600",
  },
  {
    label: "Redis (Upstash)",
    sublabel: "Low-Latency Caching Layer",
    icon: Zap,
    color: "from-rose-400 to-red-500",
  },
  {
    label: "Vercel & Render",
    sublabel: "Cloud Frontend & Backend Deployment",
    icon: Layers,
    color: "from-slate-400 to-slate-600",
  },
];

/* ─────────────────────────── helpers ─────────────────────────── */

const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.06,
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

function HeroActionLink({
  href,
  label,
  icon: Icon,
  primary = false,
  placeholderTitle,
}: {
  href: string;
  label: string;
  icon: LucideIcon;
  primary?: boolean;
  placeholderTitle: string;
}) {
  const isConfigured = Boolean(href && href !== "#");
  const classes = primary
    ? "flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-semibold shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50 transition-shadow"
    : "flex items-center gap-2 px-7 py-3.5 rounded-full backdrop-blur-lg bg-white/10 border border-white/20 text-white font-semibold hover:bg-white/15 transition-all";

  if (!isConfigured) {
    return (
      <button
        type="button"
        disabled
        title={placeholderTitle}
        aria-label={`${label} (${placeholderTitle})`}
        className={`${classes} opacity-60 cursor-not-allowed`}
      >
        <Icon className="w-5 h-5" /> {label}
      </button>
    );
  }

  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={classes}
      whileHover={{ scale: 1.05, y: -2 }}
      whileTap={{ scale: 0.97 }}
    >
      <Icon className="w-5 h-5" /> {label}
    </motion.a>
  );
}

/* ─────────────────────────── page ─────────────────────────── */

export default function TrashTrackAIPage() {
  const [activeTab, setActiveTab] = useState<keyof typeof techStack>("Frontend");
  const { scrollYProgress } = useScroll();
  const headerOpacity = useTransform(scrollYProgress, [0, 0.12], [1, 0]);
  const headerScale = useTransform(scrollYProgress, [0, 0.12], [1, 0.95]);
  const scaleX = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <div className="min-h-screen bg-[#060b18] text-white overflow-x-hidden">
      {/* Scroll progress */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 origin-left z-[100]"
        style={{ scaleX }}
      />

      {/* Back nav */}
      <nav className="fixed top-4 left-4 z-50">
        <Link href="/#projects">
          <motion.span
            className="flex items-center gap-2 px-4 py-2 rounded-full backdrop-blur-xl bg-white/10 border border-white/20 text-sm font-medium text-white/80 hover:text-white hover:bg-white/15 transition-all cursor-pointer"
            whileHover={{ x: -4 }}
          >
            <ChevronLeft className="w-4 h-4" /> Back to Portfolio
          </motion.span>
        </Link>
      </nav>

      {/* ── HERO ── */}
      <motion.section
        style={{ opacity: headerOpacity, scale: headerScale }}
        className="relative min-h-screen flex flex-col items-center justify-center text-center px-4 sm:px-6 pt-24 sm:pt-20 pb-12 overflow-hidden"
      >
        {/* Radial glow bg */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[900px] rounded-full bg-emerald-600/15 blur-[120px]" />
          <div className="absolute top-20 right-10 w-72 h-72 rounded-full bg-teal-500/10 blur-[80px] animate-pulse" />
          <div
            className="absolute bottom-20 left-10 w-72 h-72 rounded-full bg-cyan-500/10 blur-[80px] animate-pulse"
            style={{ animationDelay: "1.5s" }}
          />
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage:
                "linear-gradient(to right, #10b981 1px, transparent 1px), linear-gradient(to bottom, #10b981 1px, transparent 1px)",
              backgroundSize: "64px 64px",
            }}
          />
        </div>

        <motion.div
          className="relative z-10 max-w-5xl mx-auto"
          initial="hidden"
          animate="visible"
          variants={stagger}
        >
          {/* Badge */}
          <motion.div variants={fadeUp} className="flex justify-center mb-6">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-sm font-semibold backdrop-blur-sm">
              <Layers className="w-4 h-4" /> AI-Powered Civic Tech Platform
            </span>
          </motion.div>

          {/* Title */}
          <motion.h1
            variants={fadeUp}
            className="text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-black mb-6 leading-none"
          >
            <span className="bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 bg-clip-text text-transparent">
              TrashTrack
            </span>{" "}
            <span className="text-white/90">AI</span>
          </motion.h1>

          {/* Tagline */}
          <motion.p
            variants={fadeUp}
            className="text-xl md:text-2xl text-slate-300 mb-4 font-medium"
          >
            {TRASHTRACK_CARD.subtitle}
          </motion.p>

          <motion.p
            variants={fadeUp}
            className="text-base md:text-lg text-slate-400 max-w-3xl mx-auto mb-10 leading-relaxed"
          >
            {TRASHTRACK_CARD.description}
          </motion.p>

          {/* CTA buttons */}
          <motion.div
            variants={fadeUp}
            className="flex flex-wrap gap-4 justify-center mb-14"
          >
            <HeroActionLink
              href={TRASHTRACK_LINKS.github}
              label="GitHub"
              icon={Github}
              primary
              placeholderTitle="Add your GitHub repository URL in src/lib/trashtrack.ts"
            />
            <HeroActionLink
              href={TRASHTRACK_LINKS.demo}
              label="Live Demo"
              icon={ExternalLink}
              placeholderTitle="Add your deployed Live Demo URL in src/lib/trashtrack.ts"
            />
            <motion.a
              href="#features"
              className="flex items-center gap-2 px-7 py-3.5 rounded-full backdrop-blur-lg bg-white/10 border border-white/20 text-white font-semibold hover:bg-white/15 transition-all"
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.97 }}
            >
              Explore Features <ChevronDown className="w-4 h-4" />
            </motion.a>
          </motion.div>

          {/* Tags */}
          <motion.div
            variants={fadeUp}
            className="flex flex-wrap gap-2 justify-center"
          >
            {TRASHTRACK_CARD.tech.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 rounded-full text-xs font-semibold bg-white/5 border border-white/10 text-white/70 hover:text-white hover:bg-white/10 transition-colors"
              >
                {tag}
              </span>
            ))}
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 1.8 }}
        >
          <ChevronDown className="w-6 h-6 text-white/30" />
        </motion.div>
      </motion.section>

      {/* ── ROLE-BASED DASHBOARDS ── */}
      <section className="px-4 sm:px-6 pb-24">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            variants={stagger}
          >
            <motion.div variants={fadeUp} className="text-center mb-12">
              <span className="inline-block px-4 py-1.5 rounded-full bg-teal-500/15 border border-teal-500/30 text-teal-400 text-sm font-semibold mb-4">
                Three Dedicated Dashboards
              </span>
              <h2 className="text-3xl md:text-5xl font-black text-white">
                Built for{" "}
                <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                  Every Stakeholder
                </span>
              </h2>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {roleDashboards.map((item, i) => {
                const Icon = item.icon;
                return (
                  <motion.div
                    key={item.role}
                    variants={fadeUp}
                    custom={i}
                    className="relative group rounded-3xl p-7 border border-white/10 bg-white/[0.03] backdrop-blur-sm overflow-hidden hover:border-white/20 transition-all"
                  >
                    <div
                      className={`absolute inset-0 opacity-0 group-hover:opacity-10 bg-gradient-to-br ${item.gradient} transition-opacity`}
                    />
                    <div
                      className={`inline-flex p-3.5 rounded-2xl bg-gradient-to-br ${item.gradient} mb-5 shadow-lg`}
                    >
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-3">
                      {item.role}
                    </h3>
                    <p className="text-sm text-slate-400 leading-relaxed">
                      {item.description}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── KEY FEATURES ── */}
      <section id="features" className="px-4 sm:px-6 pb-24">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.05 }}
            variants={stagger}
          >
            <motion.div variants={fadeUp} className="text-center mb-16">
              <span className="inline-block px-4 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-sm font-semibold mb-4">
                Key Features
              </span>
              <h2 className="text-3xl md:text-5xl font-black text-white mb-4">
                End-to-End Civic{" "}
                <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                  Waste Management
                </span>
              </h2>
              <p className="text-slate-400 max-w-2xl mx-auto">
                Computer vision, spatial prioritization, and real-time tracking
                working together across citizen reporting and municipal
                operations.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((f, i) => {
                const Icon = f.icon;
                return (
                  <motion.div
                    key={f.title}
                    variants={fadeUp}
                    custom={i}
                    whileHover={{ y: -6, scale: 1.015 }}
                    className="group relative rounded-3xl p-7 border border-white/10 bg-white/[0.03] backdrop-blur-sm overflow-hidden transition-all hover:border-white/20"
                  >
                    <div
                      className={`absolute inset-0 opacity-0 group-hover:opacity-10 bg-gradient-to-br ${f.gradient} transition-opacity duration-500`}
                    />
                    <div
                      className={`inline-flex p-3.5 rounded-2xl bg-gradient-to-br ${f.gradient} shadow-lg mb-5`}
                    >
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-lg font-bold text-white mb-2">
                      {f.title}
                    </h3>
                    <p className="text-sm text-slate-400 leading-relaxed flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                      <span>{f.description}</span>
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── TECH STACK ── */}
      <section className="px-4 sm:px-6 pb-24">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
            variants={stagger}
          >
            <motion.div variants={fadeUp} className="text-center mb-12">
              <span className="inline-block px-4 py-1.5 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-400 text-sm font-semibold mb-4">
                Technology Stack
              </span>
              <h2 className="text-3xl md:text-5xl font-black text-white mb-4">
                Built With{" "}
                <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                  Modern Tools
                </span>
              </h2>
            </motion.div>

            {/* Tab selector */}
            <motion.div
              variants={fadeUp}
              className="flex flex-wrap gap-2 justify-center mb-10"
            >
              {(Object.keys(techStack) as Array<keyof typeof techStack>).map(
                (tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-5 py-2.5 rounded-full text-sm font-semibold transition-all ${
                      activeTab === tab
                        ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-500/30"
                        : "bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    {tab}
                  </button>
                )
              )}
            </motion.div>

            {/* Tech pills */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.3 }}
                className="flex flex-wrap gap-3 justify-center"
              >
                {techStack[activeTab].map((tech, i) => (
                  <motion.div
                    key={tech.name}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.05 }}
                    className={`px-5 py-2.5 rounded-full font-semibold text-white text-sm bg-gradient-to-r ${tech.color} shadow-lg`}
                  >
                    {tech.name}
                  </motion.div>
                ))}
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* ── ARCHITECTURE ── */}
      <section className="px-4 sm:px-6 pb-24">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            variants={stagger}
          >
            <motion.div variants={fadeUp} className="text-center mb-14">
              <span className="inline-block px-4 py-1.5 rounded-full bg-teal-500/15 border border-teal-500/30 text-teal-400 text-sm font-semibold mb-4">
                System Architecture
              </span>
              <h2 className="text-3xl md:text-5xl font-black text-white">
                How It All{" "}
                <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                  Connects
                </span>
              </h2>
            </motion.div>

            <div className="flex flex-col items-center gap-0">
              {architectureSteps.map((step, i) => {
                const Icon = step.icon;
                return (
                  <React.Fragment key={step.label}>
                    <motion.div
                      variants={fadeUp}
                      custom={i}
                      className="group relative w-full max-w-md"
                    >
                      <div className="relative flex items-center gap-4 p-5 rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-sm hover:border-white/25 transition-all overflow-hidden">
                        <div
                          className={`absolute inset-0 opacity-0 group-hover:opacity-10 bg-gradient-to-r ${step.color} transition-opacity`}
                        />
                        <div
                          className={`p-3 rounded-xl bg-gradient-to-br ${step.color} shadow-lg flex-shrink-0`}
                        >
                          <Icon className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <p className="font-bold text-white">{step.label}</p>
                          <p className="text-sm text-slate-400">
                            {step.sublabel}
                          </p>
                        </div>
                        <div className="ml-auto">
                          <div
                            className={`w-2.5 h-2.5 rounded-full bg-gradient-to-r ${step.color} animate-pulse`}
                          />
                        </div>
                      </div>
                    </motion.div>
                    {i < architectureSteps.length - 1 && (
                      <motion.div
                        variants={fadeUp}
                        custom={i + 0.5}
                        className="flex flex-col items-center my-1"
                      >
                        <div className="w-px h-6 bg-gradient-to-b from-white/20 to-transparent" />
                        <ChevronDown className="w-4 h-4 text-white/25" />
                        <div className="w-px h-1 bg-gradient-to-b from-white/10 to-transparent" />
                      </motion.div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── CTA FOOTER ── */}
      <section className="px-4 sm:px-6 pb-20">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="relative rounded-3xl p-8 sm:p-12 text-center overflow-hidden border border-white/10"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/40 via-teal-900/30 to-cyan-900/20" />
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-72 h-72 bg-emerald-600/20 rounded-full blur-3xl" />

            <div className="relative z-10">
              <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">
                Want to Know More?
              </h2>
              <p className="text-slate-400 mb-8 max-w-lg mx-auto">
                Explore the TrashTrack AI repository or reach out to discuss the
                computer vision, geospatial PostGIS queries, and architecture.
              </p>
              <div className="flex flex-wrap gap-4 justify-center">
                <HeroActionLink
                  href={TRASHTRACK_LINKS.github}
                  label="GitHub"
                  icon={Github}
                  primary
                  placeholderTitle="Add your GitHub repository URL in src/lib/trashtrack.ts"
                />
                <HeroActionLink
                  href={TRASHTRACK_LINKS.demo}
                  label="Live Demo"
                  icon={ExternalLink}
                  placeholderTitle="Add your deployed Live Demo URL in src/lib/trashtrack.ts"
                />
                <Link href="/#contact">
                  <motion.span
                    className="flex items-center gap-2 px-7 py-3.5 rounded-full bg-white/10 border border-white/20 text-white font-semibold hover:bg-white/15 transition-all cursor-pointer"
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    <MessageSquare className="w-5 h-5" /> Get in Touch
                  </motion.span>
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <div className="h-24 bg-gradient-to-t from-[#060b18] to-transparent" />
    </div>
  );
}
