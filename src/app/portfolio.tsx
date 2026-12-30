"use client";
import React, { useState, useEffect, useRef } from 'react';
import { motion, useScroll, useTransform, useMotionValue, useMotionValueEvent, useSpring, AnimatePresence, useReducedMotion, type MotionValue } from 'framer-motion';
import { Github, Linkedin, Mail, Moon, Sun, Menu, X, Calendar, Code2 } from 'lucide-react';
import Image from 'next/image';
import { useTheme } from 'next-themes';
import Skills from '../components/sections/skills';
import LeetCode from '../components/sections/leetcode';
import Resume from '../components/sections/resume';
import ProjectsSection from '../components/sections/projects';
import Contact from '../components/sections/contact';

const NAV_ITEMS = ['About', 'Skills', 'LeetCode', 'Projects', 'Experience', 'Resume', 'Contact'] as const;
const CODOLIO_URL = 'https://codolio.com/profile/Princemehta';

const Portfolio = () => {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  const cursorX = useMotionValue(-400);
  const cursorY = useMotionValue(-400);
  const smoothX = useSpring(cursorX, { damping: 30, stiffness: 200 });
  const smoothY = useSpring(cursorY, { damping: 30, stiffness: 200 });

  useEffect(() => {
    setMounted(true);
    if (!window.matchMedia('(pointer: fine)').matches) return;
    const handleMouseMove = (e: MouseEvent) => {
      cursorX.set(e.clientX - 192);
      cursorY.set(e.clientY - 192);
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [cursorX, cursorY]);

  const currentTheme = mounted ? (resolvedTheme ?? 'dark') : 'dark';
  const toggleTheme = () => {
    setTheme(currentTheme === 'dark' ? 'light' : 'dark');
  };

  return (
    <div className="min-h-screen overflow-x-clip bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-950 dark:via-blue-950 dark:to-indigo-950 text-slate-900 dark:text-slate-100 transition-colors duration-500">
      
      {/* Lightweight Radial Glow Background (zero blur-filter cost) */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="hidden md:block absolute w-96 h-96 rounded-full"
          style={{
            x: smoothX,
            y: smoothY,
            willChange: 'transform',
            background: 'radial-gradient(circle, rgba(99, 102, 241, 0.22) 0%, rgba(59, 130, 246, 0.1) 40%, transparent 70%)',
          }}
        />
        <div
          className="absolute top-10 right-10 w-96 h-96 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(6, 182, 212, 0.18) 0%, rgba(59, 130, 246, 0.08) 45%, transparent 72%)',
          }}
        />
        <div
          className="absolute bottom-10 left-10 w-96 h-96 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(168, 85, 247, 0.18) 0%, rgba(236, 72, 153, 0.08) 45%, transparent 72%)',
          }}
        />
      </div>

      <Navigation theme={currentTheme} toggleTheme={toggleTheme} />
      <Hero />
      <About />
      <Skills />
      <LeetCode theme={currentTheme} />
      <ProjectsSection />
      <Experience />
      <Resume />
      <Contact />
      <Footer />
    </div>
  );
};

// Navigation Component
const Navigation = ({ theme, toggleTheme }: { theme: string; toggleTheme: () => void }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="fixed top-0 w-full backdrop-blur-md bg-white/80 dark:bg-slate-900/80 border-b border-slate-200/50 dark:border-slate-800/50 z-50"
    >
      <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
        <motion.a
          href="#"
          className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent"
          whileHover={{ scale: 1.05 }}
        >
          <span>P</span>
        </motion.a>
        <div className="flex items-center gap-3 md:gap-6">
          <div className="hidden md:flex items-center gap-4 lg:gap-6">
            {NAV_ITEMS.map((item) => (
              <motion.a
                key={item}
                href={`#${item.toLowerCase()}`}
                className="text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                whileHover={{ y: -2 }}
              >
                {item}
              </motion.a>
            ))}
            <motion.a
              href={CODOLIO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 dark:focus-visible:outline-blue-400 rounded"
              whileHover={{ y: -2 }}
            >
              <Code2 className="w-4 h-4" aria-hidden="true" />
              <span>Codolio</span>
            </motion.a>
          </div>
          <motion.button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="p-2 rounded-full bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors"
            whileHover={{ scale: 1.1, rotate: 180 }}
            whileTap={{ scale: 0.9 }}
          >
            <AnimatePresence mode="wait">
              {theme === 'dark' ? (
                <motion.div key="sun" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
                  <Sun className="w-5 h-5" />
                </motion.div>
              ) : (
                <motion.div key="moon" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}>
                  <Moon className="w-5 h-5" />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden p-2 rounded-full bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden overflow-hidden border-t border-slate-200/50 dark:border-slate-800/50 bg-white/90 dark:bg-slate-900/95 backdrop-blur-xl"
          >
            <div className="px-6 py-4 flex flex-col gap-3">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item}
                  href={`#${item.toLowerCase()}`}
                  onClick={() => setMobileOpen(false)}
                  className="py-2 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 font-medium transition-colors"
                >
                  {item}
                </a>
              ))}
              <a
                href={CODOLIO_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-2 py-2 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:focus-visible:outline-blue-400 rounded"
              >
                <Code2 className="w-4 h-4" aria-hidden="true" />
                <span>Codolio</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

// Hero Component
const Hero = () => {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const opacity = useTransform(scrollYProgress, [0.35, 1], [1, 0]);
  const scale = useTransform(scrollYProgress, [0.35, 1], [1, 0.9]);

  return (
    <motion.section
      ref={heroRef}
      style={{ opacity, scale }}
      className="relative min-h-screen flex items-center justify-center px-6 pt-20"
    >
      <div className="max-w-4xl mx-auto text-center z-10">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <motion.div className="mb-8 flex justify-center" initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1, type: 'spring' }}>
            <div className="relative group">
              <motion.div
                className="w-40 h-40 md:w-48 md:h-48 rounded-full overflow-hidden border-4 border-white dark:border-slate-800 shadow-2xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center"
                whileHover={{ scale: 1.05 }}
              >
                <Image src="/my image.jpeg" alt="Prince Kumar" width={192} height={192} className="w-full h-full object-cover" priority />
              </motion.div>
              <motion.div
                className="absolute inset-0 rounded-full border-2 border-blue-500"
                animate={{ scale: [1, 1.1, 1], opacity: [0.5, 0, 0.5] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              />
            </div>
          </motion.div>
          <motion.h2 className="text-xl md:text-2xl font-semibold text-blue-600 dark:text-blue-400 mb-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
            Hello, I&apos;m
          </motion.h2>
          <motion.h1
            className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4, type: 'spring' }}
          >
            Prince Kumar
          </motion.h1>
          <motion.p className="text-xl md:text-2xl text-slate-600 dark:text-slate-400 mb-8 max-w-2xl mx-auto" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
            Crafting elegant solutions with modern technologies. Specialized in full-stack web development and Android applications.
          </motion.p>
          <motion.div className="flex gap-4 justify-center flex-wrap" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}>
            <motion.a href="#projects" className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full font-semibold shadow-lg shadow-blue-500/50" whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.95 }}>
              View Projects
            </motion.a>
            <motion.a href="#contact" className="px-8 py-4 backdrop-blur-lg bg-white/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-full font-semibold" whileHover={{ scale: 1.05, y: -2 }} whileTap={{ scale: 0.95 }}>
              Get in Touch
            </motion.a>
          </motion.div>
        </motion.div>
      </div>
    </motion.section>
  );
};

// About Component
const About = () => {
  const variants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };
  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.5 } }
  };

  return (
    <section id="about" className="py-20 px-6">
      <div className="max-w-4xl mx-auto">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, amount: "some" }} variants={variants}>
          <motion.h2 variants={itemVariants} className="text-4xl md:text-5xl font-bold mb-8 text-center">
            About <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Me</span>
          </motion.h2>
          <motion.div variants={itemVariants} className="backdrop-blur-sm bg-white/75 dark:bg-slate-900/75 rounded-3xl p-8 md:p-12 border border-slate-200/50 dark:border-slate-800/50 shadow-2xl">
            <p className="text-lg text-slate-700 dark:text-slate-300 leading-relaxed mb-6">
              I&apos;m a passionate Software Developer with expertise in building modern web applications and Android solutions. With a strong foundation in both frontend and backend technologies, I create seamless digital experiences that solve real-world problems.
            </p>
            <p className="text-lg text-slate-700 dark:text-slate-300 leading-relaxed">
              My journey in software development has led me to master technologies like Node.js, Express.js, and Android development, always staying current with industry best practices.
            </p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

// Skills component is imported from sections/skills.tsx
// Projects component is now imported from sections/projects.tsx

interface ExperienceItem {
  year: string;
  title: string;
  company: string;
  description: string;
  bullets?: string[];
  tech?: string[];
}

// Single Card inside the Sticky Stacked Deck
const StackedCard = ({
  item,
  index,
  total,
  progress,
  isActive,
}: {
  item: ExperienceItem;
  index: number;
  total: number;
  progress: MotionValue<number>;
  isActive: boolean;
}) => {
  const segments = Math.max(total - 1, 1);
  const step = 1 / segments;
  const padStart = step * 0.12;
  const padEnd = step * 0.08;

  const isFirst = index === 0;
  const isLast = index === total - 1;

  const enterStart = isFirst ? 0 : (index - 1) * step + padStart;
  const enterEnd = isFirst ? 0 : index * step - padEnd;
  const enterOpaque = isFirst ? 0 : enterStart + (enterEnd - enterStart) * 0.35;
  const exitStart = isLast ? 1 : index * step + padStart;
  const exitEnd = isLast ? 1 : (index + 1) * step - padEnd;
  const deepEnd = Math.min(1, (index + 2) * step - padEnd);

  const safeDeepEnd = deepEnd <= exitEnd ? exitEnd + 0.001 : deepEnd;
  const yValues = isFirst
    ? ['0%', '0%', '-7%', '-13%']
    : isLast
      ? ['108%', '108%', '0%', '0%']
      : ['108%', '108%', '0%', '0%', '-7%', '-13%'];

  const scaleValues = isFirst
    ? [1, 1, 0.92, 0.85]
    : isLast
      ? [0.96, 0.96, 1, 1]
      : [0.96, 0.96, 1, 1, 0.92, 0.85];

  const rotateXValues = isFirst
    ? [0, 0, -4, -7]
    : isLast
      ? [6, 6, 0, 0]
      : [6, 6, 0, 0, -4, -7];

  const opacityValues = isFirst
    ? [1, 1, 0.35, 0]
    : isLast
      ? [0, 0, 1, 1, 1]
      : [0, 0, 1, 1, 1, 0.35, 0];

  const normalizedYRange = isFirst
    ? [0, exitStart, exitEnd, safeDeepEnd]
    : isLast
      ? [0, enterStart, enterEnd, 1]
      : [0, enterStart, enterEnd, exitStart, exitEnd, safeDeepEnd];
  const normalizedOpacityRange = isFirst
    ? [0, exitStart, exitEnd, safeDeepEnd]
    : isLast
      ? [0, enterStart, enterOpaque, enterEnd, 1]
      : [0, enterStart, enterOpaque, enterEnd, exitStart, exitEnd, safeDeepEnd];

  const y = useTransform(progress, normalizedYRange, yValues);
  const scale = useTransform(progress, normalizedYRange, scaleValues);
  const rotateX = useTransform(progress, normalizedYRange, rotateXValues);
  const opacity = useTransform(progress, normalizedOpacityRange, opacityValues);

  return (
    <motion.div
      aria-hidden={!isActive}
      className="col-start-1 row-start-1 w-full"
      style={{
        y,
        scale,
        rotateX,
        opacity,
        zIndex: index + 1,
        transformOrigin: 'center top',
        willChange: 'transform, opacity',
        pointerEvents: isActive ? 'auto' : 'none',
      }}
    >
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-7 border border-slate-200/70 dark:border-slate-700/70 shadow-2xl shadow-slate-900/15 dark:shadow-black/50 max-h-[calc(100svh-12rem)] overflow-y-auto">
        <div className="flex items-center gap-3 mb-3">
          <Calendar className="w-5 h-5 text-blue-600 flex-shrink-0" />
          <span className="text-blue-600 dark:text-blue-400 font-semibold">{item.year}</span>
        </div>
        <h3 className="text-xl sm:text-2xl font-bold mb-1">{item.title}</h3>
        <p className="text-slate-600 dark:text-slate-400 font-medium mb-3">{item.company}</p>
        <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{item.description}</p>
        {item.bullets && (
          <ul className="mt-4 space-y-2 text-sm text-slate-600 dark:text-slate-300">
            {item.bullets.map((bullet) => (
              <li key={bullet} className="flex items-start gap-2.5 leading-relaxed">
                <span className="mt-2 w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0" />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        )}
        {item.tech && (
          <div className="flex flex-wrap gap-2 mt-5">
            {item.tech.map((tech) => (
              <span
                key={tech}
                className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/10 dark:bg-white/10 text-blue-700 dark:text-slate-200 border border-blue-500/20 dark:border-white/15"
              >
                {tech}
              </span>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};

// Reusable Scroll-Driven Stacked Card Deck
const StackedDeck = ({
  items,
  label,
}: {
  items: ExperienceItem[];
  label: string;
}) => {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    mass: 0.4,
  });

  const segments = Math.max(items.length - 1, 1);

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    const nextIdx = Math.min(items.length - 1, Math.max(0, Math.round(latest * segments)));
    setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));
  });

  const scrollToCard = (targetIndex: number) => {
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const containerTop = window.scrollY + rect.top;
    const scrollable = Math.max(0, container.offsetHeight - window.innerHeight);
    const targetY = containerTop + (targetIndex / segments) * scrollable;
    window.scrollTo({ top: targetY, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  };

  if (prefersReducedMotion) {
    return (
      <div className="space-y-6" aria-label={label}>
        {items.map((item) => (
          <div
            key={`${item.title}-${item.year}`}
            className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-7 border border-slate-200/70 dark:border-slate-700/70 shadow-xl"
          >
            <div className="flex items-center gap-3 mb-3">
              <Calendar className="w-5 h-5 text-blue-600 flex-shrink-0" />
              <span className="text-blue-600 dark:text-blue-400 font-semibold">{item.year}</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold mb-1">{item.title}</h3>
            <p className="text-slate-600 dark:text-slate-400 font-medium mb-3">{item.company}</p>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{item.description}</p>
            {item.bullets && (
              <ul className="mt-4 space-y-2 text-sm text-slate-600 dark:text-slate-300">
                {item.bullets.map((bullet) => (
                  <li key={bullet} className="flex items-start gap-2.5 leading-relaxed">
                    <span className="mt-2 w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            )}
            {item.tech && (
              <div className="flex flex-wrap gap-2 mt-5">
                {item.tech.map((tech) => (
                  <span
                    key={tech}
                    className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/10 dark:bg-white/10 text-blue-700 dark:text-slate-200 border border-blue-500/20 dark:border-white/15"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative"
      style={{ height: `${100 + (items.length - 1) * 78}vh` }}
      aria-label={label}
    >
      <div className="sticky top-0 h-[100svh] flex flex-col justify-center px-1 sm:px-2 pt-16 pb-8 overflow-hidden">
        {/* Stacked card progress indicators */}
        <div className="flex items-center justify-center gap-2 mb-6 sm:mb-8">
          {items.map((item, idx) => {
            const isCurrent = idx === activeIndex;
            return (
              <button
                key={`${item.title}-${item.year}`}
                type="button"
                onClick={() => scrollToCard(idx)}
                aria-label={`View ${item.title} (${idx + 1} of ${items.length})`}
                aria-current={isCurrent ? 'step' : undefined}
                className={`h-2 rounded-full transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:focus-visible:outline-blue-400 ${
                  isCurrent
                    ? 'w-8 bg-gradient-to-r from-blue-600 to-purple-600'
                    : 'w-2 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400 dark:hover:bg-slate-500'
                }`}
              />
            );
          })}
          <span className="ml-2 text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
            {String(activeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
          </span>
        </div>

        {/* Overlapping 3D card deck */}
        <div
          className="grid w-full max-w-3xl mx-auto"
          style={{ perspective: 1400 }}
        >
          {items.map((item, idx) => (
            <StackedCard
              key={`${item.title}-${item.year}`}
              item={item}
              index={idx}
              total={items.length}
              progress={smoothProgress}
              isActive={idx === activeIndex}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

// Experience Component
const Experience = () => {
  const experience: ExperienceItem[] = [
    {
      year: '2026 · Approx. 1 Month',
      title: 'Backend Developer Intern',
      company: 'PearlThoughts · Backend Development & REST API Engineering',
      description:
        'Worked as a Backend Developer Intern focusing on backend development and REST API engineering. Contributed to modular server-side features, relational database operations, and secure API workflows while collaborating with team members to deliver clean, maintainable backend code.',
      bullets: [
        'Developed and maintained modular backend functionality, API routing, controllers, middleware, and business logic using Node.js, Express.js, NestJS, and TypeScript.',
        'Designed and implemented RESTful APIs with structured request and response handling, input validation, and standardized error handling.',
        'Implemented JWT-based authentication and role-based authorization across protected backend endpoints.',
        'Integrated relational database operations and SQL queries using PostgreSQL and TypeORM.',
        'Tested and debugged APIs with Postman while collaborating with team members through Git and GitHub.',
      ],
      tech: [
        'Node.js',
        'JavaScript',
        'TypeScript',
        'Express.js',
        'NestJS',
        'REST APIs',
        'JWT',
        'PostgreSQL',
        'SQL',
        'TypeORM',
        'Postman',
        'Git',
        'GitHub',
      ],
    },
    { year: '2023 - 2027', title: 'B.Tech Computer Science & Engineering', company: 'University', description: 'Currently pursuing Bachelor of Technology in Computer Science and Engineering with focus on full-stack development, Android applications, and database management.' },
    { year: '2025', title: 'Academic Projects', company: 'Personal & University Projects', description: 'Built multiple full-stack web applications and Android apps using Node.js, Express.js, MySQL, and Java to strengthen practical development skills.' },
    { year: '2026', title: 'Looking for Opportunities', company: 'Open to Internships & Jobs', description: 'Actively seeking internship and full-time opportunities in software development, web development, and Android development roles to apply my technical skills.' },
  ];

  return (
    <section id="experience" className="py-20 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        <motion.h2 initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, amount: "some" }} className="text-4xl md:text-5xl font-bold mb-8 text-center">
          Experience & <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Education</span>
        </motion.h2>
        <StackedDeck items={experience} label="Experience and Education timeline cards" />
      </div>
    </section>
  );
};


// Footer Component
const Footer = () => (
  <motion.footer initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="py-12 px-6 border-t border-slate-200/50 dark:border-slate-800/50">
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <h3 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
            <span>P</span>
          </h3>
          <p className="text-slate-600 dark:text-slate-400">
            Building the future, one line at a time.
          </p>
        </div>
        <div className="flex gap-4">
          {[
            { label: 'GitHub', icon: Github, href: 'https://github.com/PRINCE-MEHTA91' },
            { label: 'LinkedIn', icon: Linkedin, href: 'https://www.linkedin.com/in/prince-kumar001?utm_source=share&utm_campaign=share_via&utm_content=profile&utm_medium=android_app' },
            { label: 'Email', icon: Mail, href: 'mailto:mehtaprince.dev@gmail.com' },
          ].map(({ label, icon: Icon, href }) => (
            <motion.a
              key={label}
              href={href}
              target={href.startsWith('http') ? '_blank' : undefined}
              rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
              aria-label={label}
              className="p-3 rounded-full bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors"
              whileHover={{ scale: 1.1, y: -2 }}
              whileTap={{ scale: 0.9 }}
            >
              <Icon className="w-5 h-5" />
            </motion.a>
          ))}
        </div>
      </div>
      <div className="mt-8 pt-8 border-t border-slate-200/50 dark:border-slate-800/50 text-center">
        <p className="text-slate-600 dark:text-slate-400">
          © 2026 Prince Kumar. All rights reserved.
        </p>
      </div>
    </div>
  </motion.footer>
);

export default Portfolio;
