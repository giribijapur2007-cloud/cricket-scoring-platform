'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { useAppStore } from '@/store/app-store';
import {
  Zap,
  Trophy,
  BarChart3,
  Brain,
  Users,
  Smartphone,
  ArrowRight,
  ChevronRight,
  Star,
} from 'lucide-react';

/* ------------------------------------------------------------------ */
/*  Animation helpers                                                   */
/* ------------------------------------------------------------------ */
const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.6, ease: 'easeOut' },
  }),
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.92 },
  visible: (i: number) => ({
    opacity: 1,
    scale: 1,
    transition: { delay: i * 0.08, duration: 0.5, ease: 'easeOut' },
  }),
};

function AnimatedSection({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={inView ? 'visible' : 'hidden'}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Static data                                                         */
/* ------------------------------------------------------------------ */

const features = [
  {
    icon: Zap,
    title: 'Live Ball-by-Ball Scoring',
    description:
      'Score every delivery in real-time with support for wides, no-balls, byes, and all dismissal types.',
  },
  {
    icon: Trophy,
    title: 'Tournament Management',
    description:
      'Create leagues, round-robins, and knockout tournaments with automatic scheduling and points tables.',
  },
  {
    icon: BarChart3,
    title: 'Real-time Analytics',
    description:
      'Deep dive into batting, bowling, and fielding stats with interactive charts and visual breakdowns.',
  },
  {
    icon: Brain,
    title: 'AI-Powered Insights',
    description:
      'Get intelligent match predictions, performance trends, and personalized recommendations.',
  },
  {
    icon: Users,
    title: 'Team & Player Stats',
    description:
      'Comprehensive player profiles with career statistics, rankings, and head-to-head records.',
  },
  {
    icon: Smartphone,
    title: 'Mobile Responsive',
    description:
      'Score from the field or follow along from the stands — fully responsive on every device.',
  },
];

const steps = [
  {
    step: 1,
    title: 'Create Your Team',
    description: 'Set up teams, add players, assign roles, and customize your squad in minutes.',
  },
  {
    step: 2,
    title: 'Start Scoring',
    description:
      'Ball-by-ball professional scoring with all delivery types, extras, and dismissal tracking.',
  },
  {
    step: 3,
    title: 'Analyze & Improve',
    description:
      'Deep analytics, AI insights, and performance tracking to elevate every player\'s game.',
  },
];

const testimonials = [
  {
    name: 'Rajesh Kumar',
    role: 'Club Captain, Mumbai Eagles',
    quote:
      'CricBoard transformed how we manage our weekend league. The live scoring feature is a game-changer for our fans.',
    avatar: 'RK',
  },
  {
    name: 'Sarah Chen',
    role: 'Tournament Organizer',
    quote:
      'Managing 32 teams used to be a nightmare. With CricBoard, everything from scheduling to points tables is automated.',
    avatar: 'SC',
  },
  {
    name: 'Michael Patel',
    role: 'Head Coach',
    quote:
      'The analytics help me identify strengths and weaknesses in my players that I would have missed otherwise.',
    avatar: 'MP',
  },
];

const stats = [
  { value: '10,000+', label: 'Matches Scored' },
  { value: '5,000+', label: 'Teams' },
  { value: '50,000+', label: 'Players' },
  { value: '99.9%', label: 'Uptime' },
];

/* ------------------------------------------------------------------ */
/*  Component                                                           */
/* ------------------------------------------------------------------ */

export default function LandingView() {
  const setCurrentView = useAppStore((s) => s.setCurrentView);

  const handleGetStarted = () => {
    const store = useAppStore.getState();
    if (store.isAuthenticated) {
      setCurrentView('dashboard');
    } else {
      // Dispatch a custom event to open auth dialog
      window.dispatchEvent(new CustomEvent('open-auth-dialog'));
    }
  };

  const handleWatchDemo = () => {
    setCurrentView('dashboard');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* ─── Hero ─── */}
      <section className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden px-4">
        {/* Background decorative elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full bg-primary/5 blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-primary/5 blur-3xl" />
          {/* Subtle grid pattern */}
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage:
                'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
              backgroundSize: '60px 60px',
            }}
          />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto text-center">
          {/* Cricket ball decoration */}
          <motion.div
            className="flex justify-center mb-8"
            initial={{ opacity: 0, scale: 0, rotate: -180 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.8, type: 'spring', stiffness: 120 }}
          >
            <div className="relative">
              <div className="w-20 h-20 rounded-full bg-red-600 flex items-center justify-center shadow-lg shadow-red-600/20">
                <div className="w-full h-full rounded-full border-2 border-red-400/40 relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-red-400/30 to-red-800/40" />
                  <svg
                    viewBox="0 0 100 100"
                    className="absolute inset-0 w-full h-full"
                    fill="none"
                    stroke="rgba(255,255,255,0.25)"
                    strokeWidth="1.5"
                  >
                    <path d="M25,15 Q50,50 25,85" />
                    <path d="M75,15 Q50,50 75,85" />
                  </svg>
                </div>
              </div>
              <motion.div
                className="absolute -inset-3 rounded-full border border-primary/20"
                animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0, 0.3] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              />
            </div>
          </motion.div>

          {/* Heading */}
          <motion.h1
            className="text-4xl sm:text-5xl md:text-7xl font-extrabold tracking-tight leading-tight"
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={0}
          >
            <span className="bg-gradient-to-r from-primary via-emerald-400 to-primary bg-clip-text text-transparent">
              Score Every Ball.
            </span>
            <br />
            <span className="text-foreground">Track Every Dream.</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            className="mt-6 text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed"
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={2}
          >
            Professional cricket scoring, real-time analytics, and tournament
            management for the modern game.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={3}
          >
            <Button
              size="lg"
              className="w-full sm:w-auto text-base px-8 py-6 rounded-xl shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-shadow"
              onClick={handleGetStarted}
            >
              Get Started Free
              <ArrowRight className="ml-2 size-4" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="w-full sm:w-auto text-base px-8 py-6 rounded-xl border-border/50 hover:bg-accent"
              onClick={handleWatchDemo}
            >
              Watch Demo
              <ChevronRight className="ml-1 size-4" />
            </Button>
          </motion.div>
        </div>

        {/* Stats bar */}
        <motion.div
          className="absolute bottom-0 left-0 right-0 border-t border-border/50 bg-card/50 backdrop-blur-md"
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          custom={5}
        >
          <div className="max-w-5xl mx-auto px-4 py-5 grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-xl sm:text-2xl font-bold text-primary">
                  {stat.value}
                </div>
                <div className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* ─── Features ─── */}
      <section className="py-20 sm:py-28 px-4">
        <div className="max-w-6xl mx-auto">
          <AnimatedSection className="text-center mb-14">
            <motion.h2
              className="text-3xl sm:text-4xl font-bold"
              variants={fadeUp}
              custom={0}
            >
              Everything You Need to{' '}
              <span className="text-primary">Run Cricket</span>
            </motion.h2>
            <motion.p
              className="mt-4 text-muted-foreground max-w-xl mx-auto text-base sm:text-lg"
              variants={fadeUp}
              custom={1}
            >
              From local club matches to professional tournaments — one platform
              for it all.
            </motion.p>
          </AnimatedSection>

          <AnimatedSection>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {features.map((feature, i) => (
                <motion.div
                  key={feature.title}
                  variants={scaleIn}
                  custom={i}
                  whileHover={{ scale: 1.03, y: -4 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                >
                  <div className="glass-card rounded-xl p-6 h-full cursor-default transition-shadow hover:shadow-lg hover:shadow-primary/5">
                    <div className="w-11 h-11 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                      <feature.icon className="size-5 text-primary" />
                    </div>
                    <h3 className="font-semibold text-base mb-2">{feature.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* ─── How It Works ─── */}
      <section className="py-20 sm:py-28 px-4 bg-muted/30">
        <div className="max-w-5xl mx-auto">
          <AnimatedSection className="text-center mb-14">
            <motion.h2
              className="text-3xl sm:text-4xl font-bold"
              variants={fadeUp}
              custom={0}
            >
              How It{' '}
              <span className="text-primary">Works</span>
            </motion.h2>
            <motion.p
              className="mt-4 text-muted-foreground max-w-lg mx-auto text-base sm:text-lg"
              variants={fadeUp}
              custom={1}
            >
              Get started in three simple steps
            </motion.p>
          </AnimatedSection>

          <AnimatedSection>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
              {/* Connector line (desktop only) */}
              <div className="hidden md:block absolute top-12 left-[20%] right-[20%] h-px bg-border" />

              {steps.map((item, i) => (
                <motion.div
                  key={item.step}
                  variants={fadeUp}
                  custom={i}
                  className="relative text-center"
                >
                  {/* Step circle */}
                  <div className="relative z-10 mx-auto w-24 h-24 rounded-full bg-card border-2 border-primary/30 flex items-center justify-center mb-6 shadow-md">
                    <span className="text-2xl font-bold text-primary">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed max-w-xs mx-auto">
                    {item.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* ─── Testimonials ─── */}
      <section className="py-20 sm:py-28 px-4">
        <div className="max-w-6xl mx-auto">
          <AnimatedSection className="text-center mb-14">
            <motion.h2
              className="text-3xl sm:text-4xl font-bold"
              variants={fadeUp}
              custom={0}
            >
              Loved by{' '}
              <span className="text-primary">Cricket Enthusiasts</span>
            </motion.h2>
          </AnimatedSection>

          <AnimatedSection>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {testimonials.map((t, i) => (
                <motion.div
                  key={t.name}
                  variants={fadeUp}
                  custom={i}
                  whileHover={{ y: -4 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                >
                  <div className="glass-card rounded-xl p-6 h-full flex flex-col">
                    {/* Stars */}
                    <div className="flex gap-0.5 mb-4">
                      {[...Array(5)].map((_, j) => (
                        <Star
                          key={j}
                          className="size-4 fill-amber-400 text-amber-400"
                        />
                      ))}
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed flex-1">
                      &ldquo;{t.quote}&rdquo;
                    </p>
                    <div className="flex items-center gap-3 mt-5 pt-5 border-t border-border/50">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                        {t.avatar}
                      </div>
                      <div>
                        <div className="text-sm font-medium">{t.name}</div>
                        <div className="text-xs text-muted-foreground">{t.role}</div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* ─── CTA Section ─── */}
      <section className="py-20 sm:py-28 px-4">
        <AnimatedSection>
          <div className="max-w-3xl mx-auto text-center cricket-gradient rounded-2xl px-6 py-16 sm:px-12 sm:py-20 relative overflow-hidden">
            {/* Decorative circles */}
            <div className="absolute -top-20 -right-20 w-60 h-60 rounded-full bg-white/10 blur-2xl" />
            <div className="absolute -bottom-20 -left-20 w-60 h-60 rounded-full bg-white/10 blur-2xl" />

            <div className="relative z-10">
              <motion.h2
                className="text-2xl sm:text-3xl md:text-4xl font-bold text-white"
                variants={fadeUp}
                custom={0}
              >
                Ready to Transform Your
                <br />
                Cricket Experience?
              </motion.h2>
              <motion.p
                className="mt-4 text-white/80 text-base sm:text-lg max-w-lg mx-auto"
                variants={fadeUp}
                custom={1}
              >
                Join thousands of teams and players already using CricBoard.
              </motion.p>
              <motion.div
                className="mt-8"
                variants={fadeUp}
                custom={2}
              >
                <Button
                  size="lg"
                  className="bg-white text-emerald-700 hover:bg-white/90 shadow-lg px-8 py-6 rounded-xl text-base font-semibold"
                  onClick={handleGetStarted}
                >
                  Start Free
                  <ArrowRight className="ml-2 size-4" />
                </Button>
              </motion.div>
            </div>
          </div>
        </AnimatedSection>
      </section>

      {/* ─── Footer ─── */}
      <footer className="border-t border-border/50 py-10 px-4">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <div className="w-6 h-6 rounded-full bg-red-600 flex items-center justify-center">
              <div className="w-full h-full rounded-full border border-red-400/40 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-red-400/30 to-red-800/40" />
              </div>
            </div>
            <span className="font-medium text-foreground">CricBoard</span>
            <span>· Built with passion for cricket</span>
          </div>

          <nav className="flex items-center gap-6 text-sm text-muted-foreground">
            <button className="hover:text-foreground transition-colors">About</button>
            <button className="hover:text-foreground transition-colors">Contact</button>
            <button className="hover:text-foreground transition-colors">Privacy</button>
            <button className="hover:text-foreground transition-colors">Terms</button>
          </nav>
        </div>

        <div className="max-w-5xl mx-auto mt-6 pt-6 border-t border-border/30 text-center">
          <p className="text-xs text-muted-foreground">
            © 2025 CricBoard. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}