import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Check, Globe, Shield, BarChart, X, Star, User, Mail, Lock, Building, LayoutDashboard, Search, Bell, Menu, Eye, EyeOff, Sparkles, TrendingUp } from 'lucide-react';
import { Button, Card, Badge, cn } from './ui';
import { Logo } from './Logo';
import { Plan } from '../types';
import { useAuth } from '../contexts/AuthContext';

/* --- Navbar --- */
export const Navbar = ({ onNavigate }: { onNavigate: (page: string) => void }) => {
  const [scrolled, setScrolled] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  React.useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      <nav className={`fixed top-0 w-full z-50 transition-all duration-300 border-b ${scrolled ? 'bg-white/90 backdrop-blur-xl border-slate-200 shadow-sm py-3' : 'bg-transparent border-transparent py-5'}`}>
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => onNavigate('home')}>
            <Logo size="md" />
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-xs font-semibold text-slate-600 hover:text-indigo-600 transition-colors uppercase tracking-wider">Features</a>
            <a href="#testimonials" className="text-xs font-semibold text-slate-600 hover:text-indigo-600 transition-colors uppercase tracking-wider">Customers</a>
            <button onClick={() => onNavigate('pricing')} className="text-xs font-semibold text-slate-600 hover:text-indigo-600 transition-colors uppercase tracking-wider">Pricing</button>
          </div>

          <div className="flex items-center gap-4">
            <button onClick={() => onNavigate('login')} className="text-xs font-semibold uppercase tracking-wider text-slate-700 hover:text-indigo-600 hidden sm:block">Log in</button>
            <Button size="sm" onClick={() => onNavigate('dashboard')} className="hidden sm:flex bg-indigo-600 hover:bg-indigo-500 text-white">Get Started</Button>

            {/* Mobile Menu Toggle */}
            <button
              className="md:hidden p-2 text-slate-700 hover:text-slate-900"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[60] bg-white md:hidden pt-24 px-6 flex flex-col gap-6 animate-fade-in">
          <div className="absolute top-6 right-6">
            <button onClick={() => setMobileMenuOpen(false)} className="p-2 text-slate-700">
              <X className="w-8 h-8" />
            </button>
          </div>
          <button
            onClick={() => { onNavigate('home'); setMobileMenuOpen(false); }}
            className="text-3xl font-bold text-slate-900 hover:text-indigo-600 transition-colors text-left"
          >
            Home
          </button>
          <a
            href="#features"
            onClick={() => setMobileMenuOpen(false)}
            className="text-3xl font-bold text-slate-900 hover:text-indigo-600 transition-colors text-left"
          >
            Features
          </a>
          <button
            onClick={() => { onNavigate('pricing'); setMobileMenuOpen(false); }}
            className="text-3xl font-bold text-slate-900 hover:text-indigo-600 transition-colors text-left"
          >
            Pricing
          </button>
          <div className="mt-auto pb-12 flex flex-col gap-4">
            <Button size="lg" className="w-full bg-indigo-600 text-white" onClick={() => { onNavigate('dashboard'); setMobileMenuOpen(false); }}>
              Get Started
            </Button>
            <Button size="lg" variant="outline" className="w-full border-slate-300 text-slate-700" onClick={() => { onNavigate('login'); setMobileMenuOpen(false); }}>
              Log In
            </Button>
          </div>
        </div>
      )}
    </>
  );
};

/* --- Hero Section --- */
export const Hero = ({ onNavigate }: { onNavigate: (page: string) => void }) => {
  return (
    <section className="relative pt-32 pb-20 lg:pt-44 lg:pb-32 overflow-hidden bg-gradient-to-b from-slate-50 via-white to-slate-50">
      <div className="max-w-7xl mx-auto px-6 text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 mb-8 group transition-all"
        >
          <span className="px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider bg-indigo-600 text-white rounded-full">New</span>
          <span className="text-xs font-semibold text-indigo-900">HTTP-First Lead Scraping Engine v2.5</span>
          <ArrowRight className="w-3.5 h-3.5 text-indigo-600 group-hover:translate-x-1 transition-transform" />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-5xl md:text-7xl font-extrabold tracking-tight text-slate-900 mb-6 leading-[1.05]"
        >
          Target. Scrape. <br />
          <span className="gradient-text font-display">
            Outreach with Precision.
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-base md:text-xl text-slate-600 max-w-2xl mx-auto mb-10 leading-relaxed font-normal"
        >
          Discover verified Shopify, TikTok, and Instagram store owners, calculate buying desperation scores, and automate outreach.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Button size="lg" className="min-w-[200px] bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/25" onClick={() => onNavigate('dashboard')}>
            Start Free Discovery
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
          <Button size="lg" variant="outline" className="min-w-[200px] border-slate-300 text-slate-700 hover:bg-slate-100">
            View Live Demo
          </Button>
        </motion.div>

        {/* Social Proof */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-14 flex flex-col items-center gap-4"
        >
          <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Trusted by 1,200+ agencies & e-commerce brands</p>
          <div className="flex flex-wrap justify-center items-center gap-8 opacity-70">
            <div className="flex items-center gap-2 text-slate-700 font-bold text-sm"><Globe className="w-4 h-4 text-indigo-600" /> Shopify Stores</div>
            <div className="flex items-center gap-2 text-slate-700 font-bold text-sm"><TrendingUp className="w-4 h-4 text-emerald-600" /> TikTok Creators</div>
            <div className="flex items-center gap-2 text-slate-700 font-bold text-sm"><Star className="w-4 h-4 text-amber-500" /> Instagram Brands</div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

/* --- Features Section --- */
export const Features = () => {
  const features = [
    { title: "Fast HTTP Discovery", desc: "Scan Shopify stores and social bios in seconds without heavy browser lag.", icon: Globe },
    { title: "Verified MX Contacts", desc: "Direct founder and brand manager emails verified via real-time DNS MX lookups.", icon: Shield },
    { title: "Desperation Scoring", desc: "Spot store gaps (missing Klaviyo, outdated themes, absent Meta Pixels) instantly.", icon: BarChart },
    { title: "Automated Outreach", desc: "Generate tailored cold pitch angles based on detected e-commerce weaknesses.", icon: Building },
  ];

  return (
    <section id="features" className="py-24 relative bg-white border-y border-slate-200">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 mb-4">Built for High-Growth Agencies</h2>
          <p className="text-slate-600 text-base">Everything you need to source, verify, and close e-commerce lead opportunities.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f, i) => (
            <Card key={i} className="p-6 hover:shadow-xl transition-all duration-300 group rounded-xl border border-slate-200 bg-slate-50/50">
              <div className="w-11 h-11 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center mb-5 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
                <f.icon className="w-5 h-5 text-indigo-600 group-hover:text-white" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">{f.title}</h3>
              <p className="text-slate-600 text-sm leading-relaxed">{f.desc}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

/* --- Pricing Section --- */
export const Pricing = ({ onNavigate }: { onNavigate?: (page: string) => void }) => {
  const { isAuthenticated, workspace } = useAuth();

  const plans: Plan[] = [
    {
      name: "Free",
      price: "$0",
      period: "/forever",
      description: "Ideal for testing discovery and small runs.",
      features: [
        "50 scrapes/month",
        "100 verified emails/month",
        "1 workspace included",
        "Native DNS MX verification",
        "Basic email pitch generator"
      ],
      buttonText: "Start Free"
    },
    {
      name: "Pro",
      price: "$49",
      period: "/month",
      description: "For agencies scaling cold outreach.",
      features: [
        "500 scrapes/month",
        "1,000 verified emails/month",
        "3 team workspaces",
        "Desperation score analyzer",
        "Priority email support",
        "CSV / Excel exports",
        "Shopify + Social linktree scraping"
      ],
      popular: true,
      buttonText: "Start 14-Day Trial"
    },
    {
      name: "Enterprise",
      price: "$199",
      period: "/month",
      description: "Unlimited prospecting power for teams.",
      features: [
        "Unlimited scrapes",
        "Unlimited emails",
        "Unlimited workspaces",
        "Custom API integration",
        "Dedicated success manager",
        "White-label reports",
        "SLA guarantee"
      ],
      buttonText: "Contact Sales"
    }
  ];

  const handlePlanSelect = (planName: string) => {
    if (planName === "Free") {
      onNavigate?.("signup");
      return;
    }

    if (!isAuthenticated) {
      onNavigate?.("signup");
      return;
    }

    const planKey = planName.toUpperCase() as "PRO" | "ENTERPRISE";
    const workspaceId = workspace?.id;

    if (planKey === "PRO" || planKey === "ENTERPRISE") {
      if (!workspaceId) {
        alert('Please create a workspace before subscribing.');
        return;
      }

      import('../services/stripePaymentService')
        .then(async ({ stripePaymentService }) => {
          await stripePaymentService.redirectToCheckout(planKey, workspaceId);
        })
        .catch(() => {
          onNavigate?.("dashboard");
        });
    }
  };

  return (
    <section id="pricing" className="py-24 relative bg-slate-50">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 mb-4">Transparent Subscription Plans</h2>
          <p className="text-slate-600 text-base">Start free. Upgrade anytime as your team grows.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {plans.map((plan, i) => (
            <Card key={i} className={cn(
              "relative flex flex-col p-8 transition-all duration-300 rounded-2xl border bg-white shadow-sm hover:shadow-md",
              plan.popular ? "border-indigo-500 ring-2 ring-indigo-500/20 shadow-xl" : "border-slate-200"
            )}>
              {plan.popular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                  <span className="bg-indigo-600 text-white text-[10px] uppercase font-bold tracking-wider px-4 py-1 rounded-full shadow-md">Most Popular</span>
                </div>
              )}

              <h3 className="text-xl font-bold text-slate-900 mb-2">{plan.name}</h3>
              <div className="flex items-baseline gap-1 mb-3">
                <span className="text-4xl font-bold text-slate-900">{plan.price}</span>
                <span className="text-slate-500 text-sm">{plan.period}</span>
              </div>
              <p className="text-slate-600 text-xs mb-6 min-h-[32px]">{plan.description}</p>

              <ul className="space-y-3 mb-8 flex-1">
                {plan.features.map((feature, j) => (
                  <li key={j} className="flex items-center gap-2.5 text-slate-700 text-xs font-medium">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <Button
                variant={plan.popular ? "primary" : "outline"}
                className={cn("w-full py-2.5 text-sm", plan.popular ? "bg-indigo-600 hover:bg-indigo-500 text-white" : "border-slate-300 text-slate-700 hover:bg-slate-50")}
                onClick={() => handlePlanSelect(plan.name)}
              >
                {plan.buttonText}
              </Button>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

/* --- Footer --- */
export const Footer = () => (
  <footer className="bg-slate-900 text-white border-t border-slate-800 pt-16 pb-8">
    <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
      <div className="col-span-1">
        <Logo size="md" className="mb-4" />
        <p className="text-slate-400 text-xs leading-relaxed">
          The next-generation B2B lead discovery platform for Shopify stores and social brands.
        </p>
      </div>

      {[
        { title: "Product", links: ["Features", "Pricing", "API Specs", "Status"] },
        { title: "Company", links: ["About", "Careers", "Contact"] },
        { title: "Legal", links: ["Privacy Policy", "Terms of Service", "Security"] },
      ].map((col, i) => (
        <div key={i}>
          <h4 className="text-slate-200 text-xs font-semibold uppercase tracking-wider mb-4">{col.title}</h4>
          <ul className="space-y-2.5">
            {col.links.map(link => (
              <li key={link}><a href="#" className="text-slate-400 hover:text-indigo-400 text-xs transition-colors">{link}</a></li>
            ))}
          </ul>
        </div>
      ))}
    </div>
    <div className="max-w-7xl mx-auto px-6 pt-8 border-t border-slate-800 text-center text-slate-500 text-xs">
      © 2026 LeadPulse AI. All rights reserved.
    </div>
  </footer>
);

/* --- Modern Split-Screen Login Page --- */
export const Login = ({ onNavigate }: { onNavigate: (page: string) => void }) => {
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const { login, error, isLoading, clearError } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();

    try {
      await login(email, password);
      onNavigate('dashboard');
    } catch (err) {
      console.error('Login failed:', err);
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-slate-50">
      {/* Left Column - Showcase Hero */}
      <div className="hidden lg:flex flex-1 relative bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-950 p-12 flex-col justify-between overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => onNavigate('home')}>
            <Logo size="lg" />
          </div>
        </div>

        <div className="relative z-10 max-w-lg space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs text-indigo-200">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>Real-time B2B Discovery Platform</span>
          </div>

          <h1 className="text-4xl font-extrabold text-white leading-tight tracking-tight">
            Discover store founders & close deals faster.
          </h1>

          <p className="text-indigo-200/80 text-sm leading-relaxed">
            LeadPulse AI automatically scans Shopify stores, TikTok accounts, and Instagram bios to surface verified contact details and personalized sales pitches.
          </p>

          <div className="p-4 bg-white/5 backdrop-blur-md border border-white/10 rounded-xl space-y-3">
            <div className="flex items-center justify-between text-xs text-indigo-200 font-medium">
              <span>Extracted This Month</span>
              <span className="text-emerald-400 font-mono font-bold">+1,240,500 leads</span>
            </div>
            <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
              <div className="bg-gradient-to-r from-indigo-400 to-emerald-400 h-full w-[82%]" />
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6 text-xs text-indigo-300">
          <span>Trusted by top agency founders</span>
          <div className="flex gap-4">
            <span>Shopify</span>
            <span>TikTok</span>
            <span>Instagram</span>
          </div>
        </div>
      </div>

      {/* Right Column - Login Form */}
      <div className="flex-1 flex flex-col justify-center items-center p-6 sm:p-12 relative">
        <button
          onClick={() => onNavigate('home')}
          className="absolute top-8 left-8 text-xs font-semibold text-slate-500 hover:text-slate-900 flex items-center gap-1.5 transition-colors"
        >
          <X className="w-4 h-4" /> Back to Home
        </button>

        <div className="w-full max-w-md space-y-8 bg-white p-8 sm:p-10 rounded-2xl shadow-xl border border-slate-200/80">
          <div className="text-center">
            <div className="lg:hidden flex justify-center mb-4">
              <Logo size="md" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Welcome Back</h2>
            <p className="text-xs text-slate-500 mt-1">Sign in to manage your workspaces and lead discoveries</p>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
                  placeholder="name@company.com"
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg pl-10 pr-10 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
                  placeholder="••••••••"
                  required
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-md shadow-indigo-500/20"
              disabled={isLoading}
            >
              {isLoading ? 'Authenticating...' : 'Sign In'}
            </Button>
          </form>

          <div className="text-center text-xs text-slate-500 pt-2">
            Don't have an account?{' '}
            <button
              onClick={() => onNavigate('signup')}
              className="text-indigo-600 hover:text-indigo-700 font-semibold underline underline-offset-2"
            >
              Create Free Account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* --- Modern Split-Screen SignUp Page --- */
export const SignUp = ({ onNavigate }: { onNavigate: (page: string) => void }) => {
  const [name, setName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const { register, error, isLoading, clearError } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();

    try {
      await register(email, password, name);
      onNavigate('dashboard');
    } catch (err) {
      console.error('Registration failed:', err);
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-slate-50">
      {/* Left Column - Showcase Hero */}
      <div className="hidden lg:flex flex-1 relative bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-950 p-12 flex-col justify-between overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => onNavigate('home')}>
            <Logo size="lg" />
          </div>
        </div>

        <div className="relative z-10 max-w-lg space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs text-indigo-200">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>Instant Access to 50 Free Scrapes</span>
          </div>

          <h1 className="text-4xl font-extrabold text-white leading-tight tracking-tight">
            Start building your lead pipeline today.
          </h1>

          <p className="text-indigo-200/80 text-sm leading-relaxed">
            Create your account in seconds. Access Shopify store analysis, email deliverability verification, and automated cold pitches.
          </p>

          <div className="space-y-3">
            {[
              "50 free store & social scrapes every month",
              "100 DNS MX verified founder email lookups",
              "Ecommerce desperation score calculation"
            ].map((item, idx) => (
              <div key={idx} className="flex items-center gap-3 text-xs text-indigo-100 font-medium">
                <div className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5" />
                </div>
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6 text-xs text-indigo-300">
          <span>No credit card required</span>
          <span>14-day money-back guarantee</span>
        </div>
      </div>

      {/* Right Column - Signup Form */}
      <div className="flex-1 flex flex-col justify-center items-center p-6 sm:p-12 relative">
        <button
          onClick={() => onNavigate('home')}
          className="absolute top-8 left-8 text-xs font-semibold text-slate-500 hover:text-slate-900 flex items-center gap-1.5 transition-colors"
        >
          <X className="w-4 h-4" /> Back to Home
        </button>

        <div className="w-full max-w-md space-y-8 bg-white p-8 sm:p-10 rounded-2xl shadow-xl border border-slate-200/80">
          <div className="text-center">
            <div className="lg:hidden flex justify-center mb-4">
              <Logo size="md" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Create Free Account</h2>
            <p className="text-xs text-slate-500 mt-1">Get started with LeadPulse AI in less than a minute</p>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-xs font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
                  placeholder="John Doe"
                  disabled={isLoading}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Work Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
                  placeholder="name@company.com"
                  required
                  disabled={isLoading}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg pl-10 pr-10 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all outline-none"
                  placeholder="••••••••"
                  required
                  minLength={8}
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm shadow-md shadow-indigo-500/20"
              disabled={isLoading}
            >
              {isLoading ? 'Creating account...' : 'Create Free Account'}
            </Button>
          </form>

          <div className="text-center text-xs text-slate-500 pt-2">
            Already have an account?{' '}
            <button
              onClick={() => onNavigate('login')}
              className="text-indigo-600 hover:text-indigo-700 font-semibold underline underline-offset-2"
            >
              Log in
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
