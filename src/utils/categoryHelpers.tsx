import React from 'react';
import {
  Briefcase,
  Laptop,
  Building,
  TrendingUp,
  Gift,
  HelpCircle,
  Utensils,
  Car,
  ShoppingBag,
  Film,
  BookOpen,
  Heart,
  CreditCard,
  Plane,
  ArrowUpRight,
  ArrowDownLeft,
} from 'lucide-react';
import type { TransactionCategory, TransactionType } from '../types';

export interface CategoryDetail {
  name: TransactionCategory;
  icon: React.ReactNode;
  colorClass: string; // Tailwind color class e.g., 'emerald'
  bgColor: string;     // bg style
  textColor: string;   // text style
  borderColor: string; // border style
}

export const getCategoryDetail = (category: TransactionCategory): {
  icon: React.ReactNode;
  colorClass: string;
  badgeClass: string;
} => {
  const mapping: Record<string, { icon: React.ReactNode; colorClass: string; badgeClass: string }> = {
    // Income Categories
    Salary: {
      icon: <Briefcase className="w-4 h-4" />,
      colorClass: 'emerald',
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    },
    Freelancing: {
      icon: <Laptop className="w-4 h-4" />,
      colorClass: 'cyan',
      badgeClass: 'bg-cyan-50 text-cyan-700 border-cyan-100',
    },
    Business: {
      icon: <Building className="w-4 h-4" />,
      colorClass: 'indigo',
      badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-100',
    },
    Investments: {
      icon: <TrendingUp className="w-4 h-4" />,
      colorClass: 'blue',
      badgeClass: 'bg-blue-50 text-blue-700 border-blue-100',
    },
    Gifts: {
      icon: <Gift className="w-4 h-4" />,
      colorClass: 'purple',
      badgeClass: 'bg-purple-50 text-purple-700 border-purple-100',
    },
    
    // Expense Categories
    Food: {
      icon: <Utensils className="w-4 h-4" />,
      colorClass: 'amber',
      badgeClass: 'bg-amber-50 text-amber-700 border-amber-100',
    },
    Transportation: {
      icon: <Car className="w-4 h-4" />,
      colorClass: 'sky',
      badgeClass: 'bg-sky-50 text-sky-700 border-sky-100',
    },
    Shopping: {
      icon: <ShoppingBag className="w-4 h-4" />,
      colorClass: 'pink',
      badgeClass: 'bg-pink-50 text-pink-700 border-pink-100',
    },
    Entertainment: {
      icon: <Film className="w-4 h-4" />,
      colorClass: 'violet',
      badgeClass: 'bg-violet-50 text-violet-700 border-violet-100',
    },
    Education: {
      icon: <BookOpen className="w-4 h-4" />,
      colorClass: 'teal',
      badgeClass: 'bg-teal-50 text-teal-700 border-teal-100',
    },
    Health: {
      icon: <Heart className="w-4 h-4" />,
      colorClass: 'rose',
      badgeClass: 'bg-rose-50 text-rose-700 border-rose-100',
    },
    Bills: {
      icon: <CreditCard className="w-4 h-4" />,
      colorClass: 'orange',
      badgeClass: 'bg-orange-50 text-orange-700 border-orange-100',
    },
    Travel: {
      icon: <Plane className="w-4 h-4" />,
      colorClass: 'fuchsia',
      badgeClass: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-100',
    },
    
    // Default Other
    Other: {
      icon: <HelpCircle className="w-4 h-4" />,
      colorClass: 'slate',
      badgeClass: 'bg-slate-50 text-slate-700 border-slate-200',
    },
  };

  return mapping[category] || {
    icon: <HelpCircle className="w-4 h-4" />,
    colorClass: 'slate',
    badgeClass: 'bg-slate-50 text-slate-700 border-slate-200',
  };
};

export const getTypeDetail = (type: TransactionType) => {
  if (type === 'income') {
    return {
      icon: <ArrowUpRight className="w-4 h-4" />,
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-100',
      colorClass: 'emerald-500',
      label: 'Income',
    };
  }
  return {
    icon: <ArrowDownLeft className="w-4 h-4" />,
    badgeClass: 'bg-red-50 text-red-700 border-red-100',
    colorClass: 'red-500',
    label: 'Expense',
  };
};
