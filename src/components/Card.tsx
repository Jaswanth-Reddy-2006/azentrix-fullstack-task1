import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'glass' | 'white' | 'default';
  hoverable?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  title?: string;
  subtitle?: string;
  headerAction?: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'glass',
  hoverable = true,
  padding = 'md',
  title,
  subtitle,
  headerAction,
  className = '',
  ...props
}) => {
  const baseStyle = 'rounded-2xl border transition-all duration-300';
  
  const variants = {
    glass: 'glass-panel border-white/40',
    white: 'bg-white border-slate-100 shadow-sm',
    default: 'bg-slate-50 border-slate-200',
  };

  const hovers = hoverable && variant === 'glass'
    ? 'glass-panel-hover'
    : hoverable
      ? 'hover:-translate-y-1 hover:shadow-md hover:border-slate-200 duration-250'
      : '';

  const paddings = {
    none: 'p-0',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  };

  return (
    <div
      className={`${baseStyle} ${variants[variant]} ${hovers} ${className}`}
      {...props}
    >
      {(title || subtitle || headerAction) && (
        <div className={`flex items-center justify-between border-b border-slate-100/50 pb-4 ${padding === 'none' ? 'px-6 pt-6' : ''}`}>
          <div>
            {title && <h3 className="text-lg font-semibold text-slate-800 tracking-tight">{title}</h3>}
            {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
          </div>
          {headerAction && <div>{headerAction}</div>}
        </div>
      )}
      <div className={padding !== 'none' ? paddings[padding] : ''}>
        {children}
      </div>
    </div>
  );
};
