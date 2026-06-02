import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'flat' | 'glass' | 'outline';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  hoverable?: boolean;
  title?: string;
  subtitle?: string;
  headerAction?: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'glass',
  padding = 'md',
  hoverable = false,
  title,
  subtitle,
  headerAction,
  className = '',
  ...props
}) => {
  const baseStyles = 'rounded-3xl transition-all duration-300';
  
  const variants = {
    glass: 'bg-white/40 border border-white/50 backdrop-blur-md shadow-lg shadow-slate-100/50',
    flat: 'bg-white shadow-md shadow-slate-100/40 border border-slate-100/50',
    outline: 'border border-slate-200 bg-transparent',
  };

  const paddings = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  };

  const hovers = hoverable
    ? 'hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200/50 hover:border-slate-200'
    : '';

  return (
    <div
      className={`${baseStyles} ${variants[variant]} ${paddings[padding]} ${hovers} ${className}`}
      {...props}
    >
      {(title || subtitle || headerAction) && (
        <div className="flex justify-between items-start gap-4 mb-4 pb-3 border-b border-slate-100/50">
          <div>
            {title && (
              <h4 className="text-sm font-bold text-slate-800 tracking-tight">
                {title}
              </h4>
            )}
            {subtitle && (
              <p className="text-[10px] text-slate-400 mt-1 font-medium">
                {subtitle}
              </p>
            )}
          </div>
          {headerAction && <div className="shrink-0">{headerAction}</div>}
        </div>
      )}
      {children}
    </div>
  );
};
export default Card;
