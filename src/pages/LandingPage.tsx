import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  TrendingUp,
  Shield,
  Layers,
  Smartphone,
  PlusCircle,
  BarChart3,
  Check,
  Star,
  DollarSign,
} from 'lucide-react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  const features = [
    {
      title: 'Expense Tracking',
      desc: 'Log expenses instantly and sort them by standard fintech categories.',
      icon: <Layers className="w-6 h-6 text-primary-indigo" />,
    },
    {
      title: 'Income Logging',
      desc: 'Keep record of salaries, business dividends, investments, and gifts.',
      icon: <TrendingUp className="w-6 h-6 text-accent-emerald" />,
    },
    {
      title: 'Smart Analytics',
      desc: 'Understand spending patterns instantly with interactive visual charts.',
      icon: <BarChart3 className="w-6 h-6 text-accent-cyan" />,
    },
    {
      title: 'Category Manager',
      desc: 'Keep transactions organized using beautiful color-coded tags.',
      icon: <PlusCircle className="w-6 h-6 text-purple-600" />,
    },
    {
      title: 'Secure JWT Storage',
      desc: 'Your data is secured with password hashing and state-of-the-art token authorization.',
      icon: <Shield className="w-6 h-6 text-orange-500" />,
    },
    {
      title: 'SaaS Responsive UI',
      desc: 'Track your budget on any device - desktop fixed panels or mobile drawer viewports.',
      icon: <Smartphone className="w-6 h-6 text-rose-500" />,
    },
  ];

  const benefits = [
    {
      tag: 'GROWTH',
      title: 'Save More Money Automatically',
      desc: 'By setting savings target goals in settings, Aura Budget tracks your actual cash accumulation rate and prompts AI-driven budget tips when limits are critical.',
      bullets: ['Custom monthly savings indicators', 'Instant budget threshold checks', 'Smart MoM expenditure insights'],
      gradient: 'from-blue-500/10 to-indigo-500/10',
    },
    {
      tag: 'HABITS',
      title: 'Understand Where Your Capital Flows',
      desc: 'Visualize distributions of expenditures in color-coded pie charts and compare Cashflow balances side by side. Make informed decisions and reduce discretionary bills.',
      bullets: ['Interactive category pie breakups', 'Chronological bar cashflows', 'Net savings area trackers'],
      gradient: 'from-emerald-500/10 to-teal-500/10',
    },
  ];

  const testimonials = [
    {
      name: 'Sarah Connor',
      role: 'Freelance Designer',
      text: 'BudgetFlow helped me understand where my consulting income was slipping away. The landing layout, fast forms, and interactive charts are beautiful!',
      stars: 5,
    },
    {
      name: 'David Miller',
      role: 'SaaS Founder',
      text: 'Unlike other financial software that requires complex banking integrations, I can just log records in 2 seconds. The insights tab saved me 18% on dining out this month.',
      stars: 5,
    },
    {
      name: 'Elena Rostova',
      role: 'Financial Analyst',
      text: 'Premium design, micro-animations, and fast load times. Highly recommend Aura Budget to anyone looking for a clean wealth ledger.',
      stars: 5,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 overflow-x-hidden font-sans">
      {/* 1. Navbar */}
      <header className="sticky top-0 z-30 bg-white/70 backdrop-blur-md border-b border-slate-100/50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 cursor-pointer">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary-blue to-primary-indigo flex items-center justify-center text-white font-bold shadow-md shadow-primary-blue/20">
              B
            </div>
            <span className="text-lg font-bold text-slate-800 tracking-tight">BudgetFlow</span>
          </Link>
          
          <nav className="hidden md:flex items-center gap-8 text-xs font-semibold text-slate-500">
            <a href="#features" className="hover:text-slate-800 transition-colors">Features</a>
            <a href="#preview" className="hover:text-slate-800 transition-colors">Dashboard</a>
            <a href="#benefits" className="hover:text-slate-800 transition-colors">Benefits</a>
            <a href="#pricing" className="hover:text-slate-800 transition-colors">Pricing</a>
          </nav>

          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/login')}
              className="text-xs font-semibold text-slate-600 hover:text-slate-800 cursor-pointer"
            >
              Login
            </button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate('/register')}
              className="shadow-md"
            >
              Get Started
            </Button>
          </div>
        </div>
      </header>

      {/* 2. Hero Section */}
      <section className="relative pt-12 md:pt-20 pb-20 md:pb-32 px-6 overflow-hidden">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Hero Left Content */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left z-10">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-[10px] font-bold text-primary-indigo tracking-wider uppercase">
              ✨ Introducing BudgetFlow 2.0
            </span>
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-tight">
              Take Control of Your Money With{' '}
              <span className="bg-gradient-to-r from-primary-blue to-primary-indigo bg-clip-text text-transparent">
                Smart Tracking
              </span>
            </h2>
            <p className="text-slate-500 text-sm md:text-base leading-relaxed max-w-xl mx-auto lg:mx-0">
              Track expenses, monitor income, visualize spending patterns, and build better financial habits. All backed by secure account persistence.
            </p>
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4">
              <Button
                variant="primary"
                size="lg"
                onClick={() => navigate('/register')}
                rightIcon={<ArrowRight className="w-4 h-4" />}
                className="shadow-xl shadow-primary-blue/10"
              >
                Start Free
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => navigate('/login')}
              >
                View Demo
              </Button>
            </div>
          </div>

          {/* Hero Right Dashboard Mockup */}
          <div className="lg:col-span-6 relative flex justify-center items-center">
            {/* Visual background gradient blur */}
            <div className="absolute -top-10 -right-10 w-72 h-72 rounded-full bg-indigo-200/40 blur-3xl" />
            <div className="absolute -bottom-10 -left-10 w-72 h-72 rounded-full bg-cyan-200/40 blur-3xl" />

            <div className="relative w-full max-w-lg aspect-video bg-white/40 border border-white/50 backdrop-blur-md rounded-3xl p-6 shadow-2xl space-y-4">
              
              {/* Header simulation */}
              <div className="flex items-center justify-between border-b border-slate-100/50 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-primary-indigo/10 flex items-center justify-center text-primary-indigo font-bold text-xs">B</div>
                  <div className="w-16 h-2.5 rounded-full bg-slate-200/80" />
                </div>
                <div className="w-12 h-2 rounded-full bg-slate-200/50" />
              </div>

              {/* Grid cards mock */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-emerald-50/70 border border-emerald-100/50 p-3 rounded-2xl">
                  <div className="w-12 h-2 rounded-full bg-slate-200/70" />
                  <div className="w-16 h-4 bg-emerald-500/10 rounded-full mt-2" />
                </div>
                <div className="bg-red-50/70 border border-red-100/50 p-3 rounded-2xl">
                  <div className="w-12 h-2 rounded-full bg-slate-200/70" />
                  <div className="w-16 h-4 bg-red-500/10 rounded-full mt-2" />
                </div>
                <div className="bg-blue-50/70 border border-blue-100/50 p-3 rounded-2xl">
                  <div className="w-12 h-2 rounded-full bg-slate-200/70" />
                  <div className="w-16 h-4 bg-blue-500/10 rounded-full mt-2" />
                </div>
              </div>

              {/* Visual chart mock */}
              <div className="h-32 bg-slate-50/70 border border-slate-100 rounded-2xl flex items-end justify-between p-3">
                <div className="w-[18%] bg-emerald-400/80 rounded-t-lg h-[65%]" />
                <div className="w-[18%] bg-red-400/80 rounded-t-lg h-[40%]" />
                <div className="w-[18%] bg-emerald-400/80 rounded-t-lg h-[90%]" />
                <div className="w-[18%] bg-red-400/80 rounded-t-lg h-[55%]" />
                <div className="w-[18%] bg-indigo-500/80 rounded-t-lg h-[75%]" />
              </div>
            </div>

            {/* 3D Floating overlay cards */}
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{
                duration: 4,
                repeat: Infinity,
                repeatType: 'reverse',
                ease: 'easeInOut',
                delay: 0,
              }}
              className="absolute -top-6 -left-6 bg-white border border-slate-100 p-3.5 rounded-2xl shadow-xl flex items-center gap-3 max-w-[180px]"
            >
              <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                <TrendingUp className="w-4.5 h-4.5" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Salary Recd</p>
                <p className="text-xs font-bold text-slate-800 mt-0.5">+$5,200.00</p>
              </div>
            </motion.div>

            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{
                duration: 4,
                repeat: Infinity,
                repeatType: 'reverse',
                ease: 'easeInOut',
                delay: 1.5,
              }}
              className="absolute -bottom-8 -right-4 bg-white border border-slate-100 p-3.5 rounded-2xl shadow-xl flex items-center gap-3 max-w-[180px]"
            >
              <div className="w-8 h-8 rounded-lg bg-indigo-100 text-primary-indigo flex items-center justify-center shrink-0">
                <Check className="w-4.5 h-4.5" />
              </div>
              <div className="min-w-0">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Savings Goal</p>
                <p className="text-xs font-bold text-slate-800 mt-0.5">30% Met! 🎉</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 3. Features Section */}
      <section id="features" className="py-20 md:py-28 bg-white border-y border-slate-100 px-6">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="text-center space-y-4 max-w-xl mx-auto">
            <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Powerful Features for Smart Budgeting
            </h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Everything you need to analyze your finances, log ledgers, and establish budget limits without any complexity.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feat) => (
              <Card key={feat.title} variant="glass" className="hover:border-slate-200">
                <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center mb-4">
                  {feat.icon}
                </div>
                <h4 className="text-sm font-bold text-slate-800 mb-2">{feat.title}</h4>
                <p className="text-[11px] text-slate-400 leading-relaxed">{feat.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Dashboard Simulation Preview */}
      <section id="preview" className="py-20 md:py-28 bg-slate-50/50 px-6">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="text-center space-y-4 max-w-xl mx-auto">
            <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              A Premium Interface Inspired by Fintech Standards
            </h3>
            <p className="text-slate-400 text-xs">
              Take a visual tour of the protect-guarded dashboard. Clean analytics cards, recent ledger tables, and automated wealth trackers.
            </p>
          </div>

          {/* Large dashboard preview card */}
          <div className="glass-panel border-white/60 p-6 md:p-8 rounded-3xl shadow-2xl space-y-6 max-w-4xl mx-auto bg-white/70">
            {/* Header Sim */}
            <div className="flex justify-between items-center pb-4 border-b border-slate-100">
              <div>
                <h4 className="text-sm font-bold text-slate-800">Hello, Jaswanth Reddy</h4>
                <p className="text-[10px] text-slate-400 mt-0.5">Here is your financial status for June 2026</p>
              </div>
              <div className="w-28 h-7 bg-slate-100 rounded-lg" />
            </div>

            {/* Metrics Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-gradient-to-r from-emerald-500/5 to-teal-500/5 border border-emerald-100/50 p-4 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Total Income</span>
                  <p className="text-sm font-bold text-slate-800 mt-1">+$5,200.00</p>
                </div>
                <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-500 flex items-center justify-center"><DollarSign className="w-4 h-4" /></div>
              </div>
              <div className="bg-gradient-to-r from-red-500/5 to-rose-500/5 border border-red-100/50 p-4 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Total Expenses</span>
                  <p className="text-sm font-bold text-slate-800 mt-1">-$2,185.00</p>
                </div>
                <div className="w-7 h-7 rounded-lg bg-red-50 text-red-500 flex items-center justify-center"><DollarSign className="w-4 h-4" /></div>
              </div>
              <div className="bg-gradient-to-r from-blue-500/5 to-indigo-500/5 border border-blue-100/50 p-4 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Net Balance</span>
                  <p className="text-sm font-bold text-slate-800 mt-1">+$3,015.00</p>
                </div>
                <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-500 flex items-center justify-center"><DollarSign className="w-4 h-4" /></div>
              </div>
            </div>

            {/* Simulated Activity ledger */}
            <div className="space-y-3">
              <h5 className="text-xs font-bold text-slate-700">Recent Activity</h5>
              <div className="divide-y divide-slate-100 border border-slate-100 rounded-2xl overflow-hidden bg-white/50">
                <div className="flex justify-between items-center p-3 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-emerald-50 rounded-lg text-emerald-600 flex items-center justify-center text-[10px] font-bold">S</div>
                    <div>
                      <p className="font-semibold text-slate-700">Salary Credit</p>
                      <p className="text-[9px] text-slate-400 mt-0.5">Salary</p>
                    </div>
                  </div>
                  <span className="font-bold text-emerald-500">+$5,200.00</span>
                </div>
                <div className="flex justify-between items-center p-3 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 bg-red-50 rounded-lg text-red-600 flex items-center justify-center text-[10px] font-bold">F</div>
                    <div>
                      <p className="font-semibold text-slate-700">Trader Joes Grocery</p>
                      <p className="text-[9px] text-slate-400 mt-0.5">Food</p>
                    </div>
                  </div>
                  <span className="font-bold text-expense-red">-$145.20</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Benefits Section */}
      <section id="benefits" className="py-20 md:py-28 bg-white border-b border-slate-100 px-6">
        <div className="max-w-7xl mx-auto space-y-20">
          {benefits.map((benefit, index) => {
            const isEven = index % 2 === 0;
            return (
              <div
                key={benefit.title}
                className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center"
              >
                {/* Text Panel */}
                <div className={`lg:col-span-6 space-y-4 ${isEven ? 'lg:order-1' : 'lg:order-2'}`}>
                  <span className="text-[10px] font-bold text-primary-indigo uppercase tracking-wider">
                    {benefit.tag}
                  </span>
                  <h4 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
                    {benefit.title}
                  </h4>
                  <p className="text-slate-500 text-xs leading-relaxed">
                    {benefit.desc}
                  </p>
                  <ul className="space-y-2 pt-2 text-xs font-semibold text-slate-600">
                    {benefit.bullets.map((b) => (
                      <li key={b} className="flex items-center gap-2">
                        <div className="w-4.5 h-4.5 rounded-full bg-indigo-50 border border-indigo-100 text-primary-indigo flex items-center justify-center shrink-0">
                          <Check className="w-3 h-3" />
                        </div>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Graph/Visual Representation Mockup */}
                <div className={`lg:col-span-6 flex justify-center ${isEven ? 'lg:order-2' : 'lg:order-1'}`}>
                  <div className={`w-full max-w-sm aspect-square rounded-3xl bg-gradient-to-br ${benefit.gradient} border border-slate-100 p-8 flex flex-col justify-between shadow-xl`}>
                    <div className="flex justify-between items-center">
                      <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-slate-700 shadow-md">
                        <TrendingUp className="w-5 h-5 text-primary-indigo" />
                      </div>
                      <div className="w-16 h-2 rounded-full bg-slate-200" />
                    </div>
                    
                    {/* Simulated card lift */}
                    <div className="bg-white rounded-2xl p-4 shadow-lg border border-slate-50 space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-[9px] font-bold text-slate-400">Total Spent</span>
                        <span className="text-[9px] font-bold text-rose-500">-12% Saved</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="w-[70%] h-full bg-primary-indigo" />
                      </div>
                      <div className="flex justify-between items-center text-[10px] font-semibold text-slate-700">
                        <span>$2,100</span>
                        <span className="text-slate-400">Target $3,000</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. Testimonials Section */}
      <section className="py-20 md:py-28 bg-slate-50/50 px-6">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="text-center space-y-4 max-w-xl mx-auto">
            <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              Validated by Smart Savers
            </h3>
            <p className="text-slate-400 text-xs">
              Hear from developers, designers, and students who have transformed their accounting habits with Aura Budget.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((test) => (
              <Card key={test.name} variant="glass" className="flex flex-col justify-between h-full bg-white/80">
                <div className="space-y-4">
                  {/* Rating stars */}
                  <div className="flex gap-1">
                    {[...Array(test.stars)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-warning-orange text-warning-orange" />
                    ))}
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed italic">
                    "{test.text}"
                  </p>
                </div>
                <div className="flex items-center gap-3 pt-6 border-t border-slate-100/50 mt-6">
                  <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center font-bold text-xs text-slate-600">
                    {test.name[0]}
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-800">{test.name}</h5>
                    <p className="text-[10px] text-slate-400 mt-0.5">{test.role}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 7. CTA Section */}
      <section className="py-20 px-6 relative overflow-hidden bg-white border-y border-slate-100">
        <div className="max-w-5xl mx-auto text-center space-y-8 relative z-10">
          <h3 className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight">
            Start Managing Your Finances Today
          </h3>
          <p className="text-slate-500 text-xs max-w-md mx-auto leading-relaxed">
            Create your account in 30 seconds. No credit card required. Track cashflow, verify insights, and take control of your financial growth.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Button
              variant="primary"
              size="lg"
              onClick={() => navigate('/register')}
              rightIcon={<ArrowRight className="w-4.5 h-4.5" />}
              className="shadow-xl shadow-primary-indigo/20"
            >
              Create Account
            </Button>
            <Button
              variant="secondary"
              size="lg"
              onClick={() => navigate('/login')}
            >
              Explore Demo
            </Button>
          </div>
        </div>
      </section>

      {/* 8. Footer */}
      <footer className="bg-slate-900 text-slate-400 py-16 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 border-b border-slate-800 pb-12">
          {/* Logo column */}
          <div className="col-span-2 space-y-4">
            <div className="flex items-center gap-3 text-white">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-primary-blue to-primary-indigo flex items-center justify-center font-bold text-sm">
                B
              </div>
              <span className="text-base font-bold tracking-tight">BudgetFlow</span>
            </div>
            <p className="text-[11px] leading-relaxed max-w-xs">
              Premium personal wealth ledger. Keep records, monitor category balances, and implement budgeting thresholds.
            </p>
          </div>

          {/* Product links */}
          <div className="space-y-3.5">
            <h5 className="text-[10px] font-bold text-white uppercase tracking-wider">Product</h5>
            <ul className="space-y-2 text-[11px]">
              <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
              <li><a href="#preview" className="hover:text-white transition-colors">SaaS Dashboard</a></li>
              <li><a href="#benefits" className="hover:text-white transition-colors">Insight Metrics</a></li>
            </ul>
          </div>

          {/* Company links */}
          <div className="space-y-3.5">
            <h5 className="text-[10px] font-bold text-white uppercase tracking-wider">Company</h5>
            <ul className="space-y-2 text-[11px]">
              <li><a href="#" className="hover:text-white transition-colors">About Us</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Security Code</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Contact Support</a></li>
            </ul>
          </div>

          {/* Social links */}
          <div className="space-y-3.5">
            <h5 className="text-[10px] font-bold text-white uppercase tracking-wider">Legal</h5>
            <ul className="space-y-2 text-[11px]">
              <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-[10px]">
          <span>&copy; {new Date().getFullYear()} BudgetFlow Technologies Inc. All rights reserved.</span>
          <div className="flex gap-4">
            <a href="#" className="hover:text-white transition-colors">Twitter</a>
            <a href="#" className="hover:text-white transition-colors">GitHub</a>
            <a href="#" className="hover:text-white transition-colors">LinkedIn</a>
          </div>
        </div>
      </footer>
    </div>
  );
};
export default LandingPage;
