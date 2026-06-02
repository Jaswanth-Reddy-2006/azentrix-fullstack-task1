import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  TrendingUp,
  Shield,
  Layers,
  Smartphone,
  PlusCircle,
  Check,
  Star,
  Brain,
  Sparkles,
} from 'lucide-react';
import { Button } from '../components/Button';
import { Card } from '../components/Card';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  const features = [
    {
      title: 'Real-time Tracking',
      desc: 'Log transactions instantly and review category breakdown charts immediately.',
      icon: <Layers className="w-6 h-6 text-blue-600" />,
    },
    {
      title: 'Wealth Analytics',
      desc: 'Monitor monthly savings margins, cashflows, and asset growth trends.',
      icon: <TrendingUp className="w-6 h-6 text-emerald-500" />,
    },
    {
      title: 'AI Smart Insights',
      desc: 'Get automated feedback, custom warning limits, and budget tips.',
      icon: <Brain className="w-6 h-6 text-purple-600" />,
    },
    {
      title: 'Collaborative Ledgers',
      desc: 'Sync budget ledgers across family members and monitor shared savings.',
      icon: <PlusCircle className="w-6 h-6 text-indigo-500" />,
    },
    {
      title: 'Fintech Grade Security',
      desc: 'Your data is secured with AES-256 tokens encryption, CSRF headers, and 2FA.',
      icon: <Shield className="w-6 h-6 text-orange-500" />,
    },
    {
      title: 'Multi-device Syncing',
      desc: 'Access your account on any desktop viewport or mobile web app.',
      icon: <Smartphone className="w-6 h-6 text-pink-500" />,
    },
  ];

  const benefits = [
    {
      tag: 'GROWTH',
      title: 'Reach Your Savings Targets Faster',
      desc: 'By setting savings target milestones, BudgetFlow monitors expenditures and lets you know when you are nearing limits before you overspend.',
      bullets: ['Custom monthly savings target logs', 'Predictive expenditure thresholds alerts', 'Detailed month-over-month cash comparisons'],
      gradient: 'from-blue-500/10 to-indigo-500/10',
    },
    {
      tag: 'CONTROL',
      title: 'Review Where Your Money Moves',
      desc: 'Analyze where your funds go using beautiful category breakdown graphs and compare income against spending side-by-side.',
      bullets: ['Interactive Recharts breakdown circles', 'Chronological bar cashflows', 'Net savings area trackers'],
      gradient: 'from-emerald-500/10 to-teal-500/10',
    },
  ];

  const testimonials = [
    {
      name: 'Sarah Jenkins',
      role: 'Product Designer',
      text: 'BudgetFlow completely transformed how I track my budget. The interface is stunning and adding transactions takes literally 2 seconds.',
      stars: 5,
    },
    {
      name: 'Michael Chen',
      role: 'Software Architect',
      text: 'The security features, clean architecture, and instant AI reports sold me. It feels like a high-end wealth tracking application.',
      stars: 5,
    },
    {
      name: 'Emma Rodriguez',
      role: 'Business Consultant',
      text: 'I love collaborating with my partner on savings targets. The charts make it easy to see where we can optimize our food and travel budgets.',
      stars: 5,
    },
  ];

  const pricingTiers = [
    {
      name: 'Starter Plan',
      price: '$0',
      desc: 'Perfect for individual savers looking to track daily expenses.',
      features: ['Up to 100 transactions/month', 'Basic analytics graphs', 'Secure local storage session', '1 budget goal ledger'],
      cta: 'Start Free',
      popular: false,
    },
    {
      name: 'Pro Platform',
      price: '$9/mo',
      desc: 'For power users tracking multiple goals and family members.',
      features: ['Unlimited transactions storage', 'Advanced charts and custom reports', 'Collaborative ledgers (up to 4 members)', 'AI Advisor audits and scans (20/mo)', 'SMS and Email security alerts', 'Priority support channels'],
      cta: 'Go Pro Trial',
      popular: true,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 overflow-x-hidden font-sans">
      {/* Hero Section */}
      <section className="relative pt-12 md:pt-20 pb-20 md:pb-32 px-6 overflow-hidden">
        {/* Background Blur Orbs */}
        <div className="absolute top-10 right-10 w-96 h-96 rounded-full bg-blue-200/40 blur-3xl -z-10" />
        <div className="absolute bottom-10 left-10 w-96 h-96 rounded-full bg-indigo-200/40 blur-3xl -z-10" />

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Text Column */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left z-10">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 border border-blue-100 text-[10px] font-bold text-blue-600 tracking-wider uppercase">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" /> Discover BudgetFlow 2.0
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-tight">
              Manage Your Capital With{' '}
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Intelligence
              </span>
            </h1>
            <p className="text-slate-500 text-xs md:text-sm leading-relaxed max-w-xl mx-auto lg:mx-0">
              A high-end personal budget and asset tracker. Secure session controls, automated saving milestones tracking, collaborative ledgers, and smart AI insights.
            </p>
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
              <Button
                variant="primary"
                size="lg"
                onClick={() => navigate('/register')}
                rightIcon={<ArrowRight className="w-4 h-4" />}
                className="shadow-xl shadow-blue-500/10"
              >
                Create Account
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

          {/* Right Mockup Graphic */}
          <div className="lg:col-span-6 relative flex justify-center items-center">
            {/* Visual Glass Platform */}
            <div className="relative w-full max-w-lg aspect-video bg-white/40 border border-white/60 backdrop-blur-md rounded-3xl p-6 shadow-2xl space-y-4">
              {/* Header simulation */}
              <div className="flex items-center justify-between border-b border-slate-100/50 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-blue-600/10 flex items-center justify-center text-blue-600 font-bold text-xs">B</div>
                  <div className="w-16 h-2.5 rounded-full bg-slate-200/80" />
                </div>
                <div className="w-12 h-2 rounded-full bg-slate-200/50" />
              </div>

              {/* KPI metrics row */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-emerald-50/70 border border-emerald-100/50 p-3 rounded-2xl">
                  <div className="w-10 h-2 rounded-full bg-slate-200/70" />
                  <div className="w-12 h-4 bg-emerald-500/10 rounded-full mt-2" />
                </div>
                <div className="bg-red-50/70 border border-red-100/50 p-3 rounded-2xl">
                  <div className="w-10 h-2 rounded-full bg-slate-200/70" />
                  <div className="w-12 h-4 bg-red-500/10 rounded-full mt-2" />
                </div>
                <div className="bg-blue-50/70 border border-blue-100/50 p-3 rounded-2xl">
                  <div className="w-10 h-2 rounded-full bg-slate-200/70" />
                  <div className="w-12 h-4 bg-blue-500/10 rounded-full mt-2" />
                </div>
              </div>

              {/* Chart line mock */}
              <div className="h-32 bg-slate-50/70 border border-slate-100 rounded-2xl flex items-end justify-between p-3">
                <div className="w-[18%] bg-emerald-400/80 rounded-t-lg h-[65%]" />
                <div className="w-[18%] bg-red-400/80 rounded-t-lg h-[40%]" />
                <div className="w-[18%] bg-emerald-400/80 rounded-t-lg h-[90%]" />
                <div className="w-[18%] bg-red-400/80 rounded-t-lg h-[55%]" />
                <div className="w-[18%] bg-blue-600/80 rounded-t-lg h-[75%]" />
              </div>
            </div>

            {/* Float Overlay items */}
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
              className="absolute -top-6 -left-6 bg-white border border-slate-100 p-3.5 rounded-2xl shadow-xl flex items-center gap-3 max-w-[170px]"
            >
              <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Salary Credit</p>
                <p className="text-xs font-bold text-slate-800 mt-0.5">+$6,400.00</p>
              </div>
            </motion.div>

            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut', delay: 1.8 }}
              className="absolute -bottom-8 -right-4 bg-white border border-slate-100 p-3.5 rounded-2xl shadow-xl flex items-center gap-3 max-w-[170px]"
            >
              <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                <Check className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Goal Progress</p>
                <p className="text-xs font-bold text-slate-800 mt-0.5">85% Achieved! 🎯</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 bg-white border-y border-slate-100 px-6">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="text-center space-y-4 max-w-xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
              Powerful Features Built for Modern Wealth Ledgers
            </h2>
            <p className="text-slate-500 text-xs leading-relaxed">
              Analyze monthly expenditure patterns, coordinate savings goals, audit receipts, and export files.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feat) => (
              <Card key={feat.title} variant="glass" className="hover:border-slate-200">
                <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center mb-4">
                  {feat.icon}
                </div>
                <h3 className="text-xs font-bold text-slate-800 mb-2">{feat.title}</h3>
                <p className="text-[10px] text-slate-400 leading-relaxed">{feat.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Showcase */}
      <section id="benefits" className="py-20 bg-slate-50/50 px-6">
        <div className="max-w-7xl mx-auto space-y-20">
          {benefits.map((benefit, idx) => {
            const isEven = idx % 2 === 0;
            return (
              <div key={benefit.title} className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                {/* Info Text */}
                <div className={`lg:col-span-6 space-y-4 ${isEven ? 'lg:order-1' : 'lg:order-2'}`}>
                  <span className="text-[9px] font-bold text-blue-600 uppercase tracking-wider">
                    {benefit.tag}
                  </span>
                  <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight leading-snug">
                    {benefit.title}
                  </h3>
                  <p className="text-slate-500 text-xs leading-relaxed">
                    {benefit.desc}
                  </p>
                  <ul className="space-y-2 pt-2 text-xs font-semibold text-slate-600">
                    {benefit.bullets.map((b) => (
                      <li key={b} className="flex items-center gap-2">
                        <div className="w-4.5 h-4.5 rounded-full bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                          <Check className="w-3 h-3" />
                        </div>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Info Graphic Card */}
                <div className={`lg:col-span-6 flex justify-center ${isEven ? 'lg:order-2' : 'lg:order-1'}`}>
                  <div className={`w-full max-w-sm aspect-square rounded-3xl bg-gradient-to-br ${benefit.gradient} border border-slate-200/50 p-8 flex flex-col justify-between shadow-xl`}>
                    <div className="flex justify-between items-center">
                      <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-slate-700 shadow-md">
                        <TrendingUp className="w-5 h-5 text-blue-600" />
                      </div>
                      <div className="w-16 h-2 rounded-full bg-slate-200/60" />
                    </div>

                    <div className="bg-white rounded-2xl p-4 shadow-lg border border-slate-50 space-y-3">
                      <div className="flex justify-between items-center text-[9px] font-bold text-slate-400">
                        <span>Aggregate Savings</span>
                        <span className="text-blue-600">+18% Saved</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="w-[75%] h-full bg-blue-600" />
                      </div>
                      <div className="flex justify-between items-center text-[9px] font-bold text-slate-600">
                        <span>$4,800.00</span>
                        <span className="text-slate-400">Milestone $6,000</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Pricing Plans */}
      <section id="pricing" className="py-20 bg-white border-t border-slate-100 px-6">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="text-center space-y-4 max-w-xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
              Flexible Tiers for Every Wealth Stage
            </h2>
            <p className="text-slate-500 text-xs">
              Start logging expenses for free, or unlock family vaults and AI-assisted financial advice models.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
            {pricingTiers.map((tier) => (
              <Card
                key={tier.name}
                variant="glass"
                padding="lg"
                className={`flex flex-col justify-between h-full relative ${
                  tier.popular ? 'border-blue-300 ring-2 ring-blue-600/10' : ''
                }`}
              >
                {tier.popular && (
                  <span className="absolute -top-3.5 right-6 px-3 py-1 rounded-full bg-blue-600 text-white text-[9px] font-bold uppercase tracking-wider">
                    MOST POPULAR
                  </span>
                )}
                <div className="space-y-4">
                  <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-widest">{tier.name}</h3>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black text-slate-900">{tier.price}</span>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-relaxed font-medium">{tier.desc}</p>
                  <ul className="space-y-2.5 pt-4 text-[10px] font-semibold text-slate-600 border-t border-slate-100">
                    {tier.features.map((feat) => (
                      <li key={feat} className="flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-blue-600" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Button
                  variant={tier.popular ? 'primary' : 'secondary'}
                  size="md"
                  onClick={() => navigate('/register')}
                  className="w-full mt-8 shadow-sm"
                >
                  {tier.cta}
                </Button>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Slider */}
      <section className="py-20 bg-slate-50/50 px-6">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="text-center space-y-4 max-w-xl mx-auto">
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Validated by Wealth Savers
            </h2>
            <p className="text-slate-500 text-xs">
              Hear from developers, designers, and consultants managing their finance ledgers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((test) => (
              <Card key={test.name} variant="glass" className="flex flex-col justify-between bg-white/75">
                <div className="space-y-3">
                  <div className="flex gap-1">
                    {[...Array(test.stars)].map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-[10px] text-slate-500 leading-relaxed italic">
                    "{test.text}"
                  </p>
                </div>
                <div className="flex items-center gap-3 pt-4 border-t border-slate-100/50 mt-6">
                  <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center font-bold text-xs text-slate-600">
                    {test.name[0]}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">{test.name}</h4>
                    <p className="text-[9px] text-slate-400">{test.role}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
export default LandingPage;
