import React from 'react';

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'text' | 'rect' | 'circle';
  width?: string | number;
  height?: string | number;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  variant = 'rect',
  width,
  height,
  className = '',
  style,
  ...props
}) => {
  const baseStyles = 'bg-slate-200 animate-pulse';

  const variants = {
    text: 'rounded-md h-3 w-full',
    rect: 'rounded-2xl',
    circle: 'rounded-full',
  };

  const inlineStyle: React.CSSProperties = {
    width: width !== undefined ? width : undefined,
    height: height !== undefined ? height : undefined,
    ...style,
  };

  return (
    <div
      className={`${baseStyles} ${variants[variant]} ${className}`}
      style={inlineStyle}
      {...props}
    />
  );
};
export default Skeleton;
