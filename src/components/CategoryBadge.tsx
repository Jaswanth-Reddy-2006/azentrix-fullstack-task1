import React from 'react';
import type { TransactionCategory } from '../types';
import { getCategoryDetail } from '../utils/categoryHelpers';

interface CategoryBadgeProps {
  category: TransactionCategory;
  showIcon?: boolean;
  className?: string;
}

export const CategoryBadge: React.FC<CategoryBadgeProps> = ({
  category,
  showIcon = true,
  className = '',
}) => {
  const { icon, badgeClass } = getCategoryDetail(category);

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium border rounded-full ${badgeClass} ${className}`}
    >
      {showIcon && <span className="opacity-80">{icon}</span>}
      <span>{category}</span>
    </span>
  );
};
