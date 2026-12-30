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
import WinterSnow from '../components/effects/winter-snow';
import { LiquidShapeStroke, LiquidTextStroke } from '../components/effects/liquid-stroke';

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
      <WinterSnow theme={currentTheme} />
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

// Deterministic floating particles for Hero (hydration-safe, zero Math.random)
const HERO_PARTICLES = [
  { left: '10%', top: '22%', size: 4, duration: 7.2, delay: 0.2, driftX: 10 },
  { left: '18%', top: '68%', size: 3, duration: 8.6, delay: 1.1, driftX: -8 },
  { left: '26%', top: '34%', size: 5, duration: 9.4, delay: 0.6, driftX: 12 },
  { left: '34%', top: '78%', size: 3, duration: 7.8, delay: 2.0, driftX: -10 },
  { left: '44%', top: '16%', size: 4, duration: 10.2, delay: 1.4, driftX: 8 },
  { left: '56%', top: '82%', size: 4, duration: 8.4, delay: 0.8, driftX: -12 },
  { left: '66%', top: '20%', size: 3, duration: 9.1, delay: 1.8, driftX: 10 },
  { left: '74%', top: '62%', size: 5, duration: 8.0, delay: 0.4, driftX: -9 },
  { left: '82%', top: '30%', size: 4, duration: 9.8, delay: 1.5, driftX: 11 },
  { left: '90%', top: '72%', size: 3, duration: 7.5, delay: 0.9, driftX: -7 },
  { left: '14%', top: '48%', size: 3, duration: 10.5, delay: 2.3, driftX: 9 },
  { left: '86%', top: '46%', size: 4, duration: 8.8, delay: 1.2, driftX: -11 },
] as const;

const HERO_NAME_WORDS = ['Prince', 'Kumar'] as const;

// Hero Component
const Hero = () => {
  const heroRef = useRef<HTMLElement>(null);
  const avatarRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [canHoverPointer, setCanHoverPointer] = useState(false);

  // Scroll-linked parallax layers
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const bgParallaxY = useTransform(scrollYProgress, [0, 1], [0, 110]);
  const avatarParallaxY = useTransform(scrollYProgress, [0, 1], [0, -45]);
  const avatarScale = useTransform(scrollYProgress, [0, 0.85], [1, 0.9]);
  const textParallaxY = useTransform(scrollYProgress, [0, 1], [0, -70]);
  const textOpacity = useTransform(scrollYProgress, [0.15, 0.88], [1, 0]);
  const ctaParallaxY = useTransform(scrollYProgress, [0, 1], [0, -90]);
  const ctaOpacity = useTransform(scrollYProgress, [0.22, 0.85], [1, 0]);

  // Zero-rerender mouse-following glow
  const glowX = useMotionValue(-300);
  const glowY = useMotionValue(-300);
  const smoothGlowX = useSpring(glowX, { damping: 28, stiffness: 160, mass: 0.6 });
  const smoothGlowY = useSpring(glowY, { damping: 28, stiffness: 160, mass: 0.6 });

  // Zero-rerender 3D tilt on profile image
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const smoothRotateX = useSpring(rawRotateX, { stiffness: 220, damping: 22 });
  const smoothRotateY = useSpring(rawRotateY, { stiffness: 220, damping: 22 });

  useEffect(() => {
    setCanHoverPointer(window.matchMedia('(pointer: fine)').matches);
  }, []);

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!canHoverPointer || prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    glowX.set(e.clientX - rect.left - 220);
    glowY.set(e.clientY - rect.top - 220);
  };

  const handleHeroMouseLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
  };

  const handleAvatarMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!canHoverPointer || prefersReducedMotion) return;
    const el = avatarRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    rawRotateX.set(-y * 16);
    rawRotateY.set(x * 16);
  };

  const handleAvatarMouseLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
  };

  const heroEase = [0.22, 1, 0.36, 1] as const;

  return (
    <section
      ref={heroRef}
      onMouseMove={handleHeroMouseMove}
      onMouseLeave={handleHeroMouseLeave}
      className="relative min-h-screen flex items-center justify-center px-6 pt-24 pb-16 overflow-x-clip"
    >
      {/* Animated Hero Background Layer */}
      <motion.div
        aria-hidden="true"
        style={prefersReducedMotion ? undefined : { y: bgParallaxY }}
        className="absolute inset-0 overflow-hidden pointer-events-none"
      >
        {/* Minimal animated grid with soft radial fade mask */}
        <div
          className="absolute -inset-12 opacity-40 dark:opacity-25"
          style={{
            WebkitMaskImage:
              'radial-gradient(ellipse 68% 60% at 50% 48%, black 30%, transparent 78%)',
            maskImage:
              'radial-gradient(ellipse 68% 60% at 50% 48%, black 30%, transparent 78%)',
          }}
        >
          <div
            className="w-full h-full hero-grid-drift"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(99, 102, 241, 0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(99, 102, 241, 0.16) 1px, transparent 1px)',
              backgroundSize: '48px 48px',
            }}
          />
        </div>

        {/* Slowly drifting gradient orbs */}
        <div
          className="hero-orb-a absolute top-[12%] left-[10%] w-[26rem] h-[26rem] rounded-full blur-3xl opacity-35 dark:opacity-25"
          style={{
            background:
              'radial-gradient(circle, rgba(59, 130, 246, 0.65) 0%, rgba(99, 102, 241, 0.25) 45%, transparent 72%)',
            willChange: 'transform',
          }}
        />
        <div
          className="hero-orb-b absolute bottom-[10%] right-[8%] w-[28rem] h-[28rem] rounded-full blur-3xl opacity-30 dark:opacity-25"
          style={{
            background:
              'radial-gradient(circle, rgba(168, 85, 247, 0.6) 0%, rgba(236, 72, 153, 0.25) 45%, transparent 72%)',
            willChange: 'transform',
          }}
        />

        {/* Subtle mouse-following spotlight inside Hero */}
        {canHoverPointer && !prefersReducedMotion && (
          <motion.div
            className="hidden md:block absolute w-[440px] h-[440px] rounded-full"
            style={{
              x: smoothGlowX,
              y: smoothGlowY,
              willChange: 'transform',
              background:
                'radial-gradient(circle, rgba(99, 102, 241, 0.18) 0%, rgba(236, 72, 153, 0.08) 40%, transparent 70%)',
            }}
          />
        )}

        {/* Lightweight deterministic floating particles */}
        {!prefersReducedMotion &&
          HERO_PARTICLES.map((p, idx) => (
            <motion.span
              key={idx}
              className="absolute rounded-full bg-blue-500/50 dark:bg-sky-300/60 shadow-[0_0_8px_rgba(99,102,241,0.55)]"
              style={{
                left: p.left,
                top: p.top,
                width: p.size,
                height: p.size,
                willChange: 'transform, opacity',
              }}
              animate={{
                y: [0, -24, 0],
                x: [0, p.driftX, 0],
                opacity: [0.2, 0.75, 0.2],
              }}
              transition={{
                duration: p.duration,
                delay: p.delay,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          ))}
      </motion.div>

      {/* Foreground Content */}
      <div className="max-w-4xl mx-auto text-center relative z-10">
        {/* Profile Image with float, rotating gradient border, glow, and 3D tilt */}
        <motion.div
          style={
            prefersReducedMotion
              ? undefined
              : { y: avatarParallaxY, scale: avatarScale }
          }
          className="mb-8 flex justify-center"
        >
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.74 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.85, ease: heroEase }}
          >
            <motion.div
              animate={prefersReducedMotion ? undefined : { y: [0, -10, 0] }}
              transition={{
                duration: 5.5,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              style={{ perspective: 900 }}
            >
              <motion.div
                ref={avatarRef}
                onMouseMove={handleAvatarMouseMove}
                onMouseLeave={handleAvatarMouseLeave}
                style={
                  prefersReducedMotion
                    ? undefined
                    : {
                        rotateX: smoothRotateX,
                        rotateY: smoothRotateY,
                        transformStyle: 'preserve-3d',
                        willChange: 'transform',
                      }
                }
                whileHover={prefersReducedMotion ? undefined : { scale: 1.04 }}
                transition={{ duration: 0.25 }}
                className="relative group p-[4px] rounded-full"
              >
                {/* Soft animated ambient glow behind photo */}
                <motion.div
                  aria-hidden="true"
                  className="absolute -inset-2 rounded-full opacity-55 blur-xl hero-ring-conic hero-ring-spin pointer-events-none"
                  animate={
                    prefersReducedMotion
                      ? undefined
                      : { opacity: [0.38, 0.68, 0.38] }
                  }
                  transition={{
                    duration: 4.5,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                />

                {/* Rotating gradient border ring */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full hero-ring-conic hero-ring-spin opacity-85"
                />

                {/* Shape-aware circular liquid-glass flowing stroke */}
                {!prefersReducedMotion && (
                  <LiquidShapeStroke
                    shape="circle"
                    strokeWidth={2.2}
                    inset={-3}
                    durationSec={5.2}
                    className="z-20"
                  />
                )}

                {/* Actual profile image container */}
                <div className="relative w-40 h-40 md:w-48 md:h-48 rounded-full overflow-hidden border-[3px] border-white dark:border-slate-950 shadow-2xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
                  <Image
                    src="/my image.jpeg"
                    alt="Prince Kumar"
                    width={192}
                    height={192}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    priority
                  />
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Intro, Name & Description with scroll parallax */}
        <motion.div
          style={
            prefersReducedMotion
              ? undefined
              : { y: textParallaxY, opacity: textOpacity }
          }
        >
          <motion.h2
            className="text-xl md:text-2xl font-semibold text-blue-600 dark:text-blue-400 mb-3 tracking-wide flex justify-center"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.18, ease: heroEase }}
          >
            {prefersReducedMotion ? (
              "Hello, I'm"
            ) : (
              <LiquidTextStroke
                text="Hello, I'm"
                variant="blue"
                strokeWidth={0.95}
                durationSec={7.2}
              />
            )}
          </motion.h2>

          <h1
            aria-label="Prince Kumar"
            className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight mb-6 flex flex-wrap justify-center gap-x-4 md:gap-x-5"
            style={{ perspective: 800 }}
          >
            {HERO_NAME_WORDS.map((word, wordIdx) => (
              <span key={word} className="inline-block overflow-hidden py-1.5" aria-hidden="true">
                <motion.span
                  className="inline-block"
                  initial={
                    prefersReducedMotion
                      ? false
                      : { opacity: 0, y: '105%', rotateX: -20 }
                  }
                  animate={{ opacity: 1, y: '0%', rotateX: 0 }}
                  transition={{
                    duration: 0.78,
                    delay: 0.34 + wordIdx * 0.14,
                    ease: heroEase,
                  }}
                >
                  {prefersReducedMotion ? (
                    <span className="hero-gradient-text">{word}</span>
                  ) : (
                    <LiquidTextStroke
                      text={word}
                      variant="gradient"
                      strokeWidth={1.35}
                      durationSec={6 + wordIdx * 0.8}
                    />
                  )}
                </motion.span>
              </span>
            ))}
          </h1>

          <p className="text-lg sm:text-xl md:text-2xl text-slate-600 dark:text-slate-300/90 mb-9 max-w-2xl mx-auto leading-relaxed">
            <motion.span
              className="block"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.6, ease: heroEase }}
            >
              Crafting elegant solutions with modern technologies.
            </motion.span>
            <motion.span
              className="block mt-1"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.74, ease: heroEase }}
            >
              Specialized in full-stack web development and Android applications.
            </motion.span>
          </p>
        </motion.div>

        {/* CTA Buttons with animated gradient, glow, border transition & press feedback */}
        <motion.div
          style={
            prefersReducedMotion
              ? undefined
              : { y: ctaParallaxY, opacity: ctaOpacity }
          }
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.88, ease: heroEase }}
          className="flex gap-4 justify-center flex-wrap"
        >
          <motion.a
            href="#projects"
            className="group relative inline-flex items-center justify-center px-8 py-4 rounded-full font-semibold text-white hero-btn-gradient shadow-lg shadow-blue-600/35 hover:shadow-xl hover:shadow-purple-500/45 transition-shadow duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500"
            whileHover={prefersReducedMotion ? undefined : { scale: 1.04, y: -3 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.96, y: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 24 }}
          >
            {/* Shape-aware pill liquid-glass stroke tracing rounded corners */}
            {!prefersReducedMotion && (
              <LiquidShapeStroke
                shape="pill"
                strokeWidth={1.8}
                inset={0.5}
                durationSec={4.4}
                className="z-20"
              />
            )}
            {/* Subtle hover shimmer sweep clipped to pill shape */}
            <span
              aria-hidden="true"
              className="absolute inset-0 overflow-hidden rounded-full pointer-events-none"
            >
              <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/25 to-transparent" />
            </span>
            <span className="relative z-10">View Projects</span>
          </motion.a>

          <motion.a
            href="#contact"
            className="group relative inline-flex items-center justify-center px-8 py-4 rounded-full font-semibold text-slate-900 dark:text-slate-100 backdrop-blur-lg bg-white/75 dark:bg-slate-900/65 border border-slate-300/80 dark:border-slate-700/90 hover:border-blue-500/70 dark:hover:border-purple-400/70 hover:bg-white/95 dark:hover:bg-slate-800/80 hover:shadow-lg hover:shadow-blue-500/15 dark:hover:shadow-purple-500/20 transition-all duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-500"
            whileHover={prefersReducedMotion ? undefined : { scale: 1.04, y: -3 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.96, y: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 24 }}
          >
            {/* Shape-aware pill liquid-glass stroke tracing rounded corners */}
            {!prefersReducedMotion && (
              <LiquidShapeStroke
                shape="pill"
                strokeWidth={1.6}
                inset={1}
                durationSec={5.2}
                reverse
                className="z-20"
              />
            )}
            <span className="relative z-10">Get in Touch</span>
          </motion.a>
        </motion.div>
      </div>
    </section>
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
