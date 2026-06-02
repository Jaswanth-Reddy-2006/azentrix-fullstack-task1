import React from 'react';
import { WalletCards } from 'lucide-react';
import { Button } from './Button';

interface EmptyStateProps {
  title: string;
  description: string;
  actionText?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionText,
  onAction,
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-14 px-4 text-center glass-panel border-dashed border-slate-200 rounded-3xl bg-white/50">
      <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center text-primary-indigo mb-4 animate-pulse">
        <WalletCards className="w-8 h-8 text-primary-indigo/80" />
      </div>
      <h3 className="text-lg font-bold text-slate-800 tracking-tight">{title}</h3>
      <p className="text-slate-400 text-xs mt-1.5 max-w-sm leading-relaxed">{description}</p>
      {actionText && onAction && (
        <Button
          variant="primary"
          size="sm"
          onClick={onAction}
          className="mt-5"
        >
          {actionText}
        </Button>
      )}
    </div>
  );
};
