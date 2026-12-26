import * as React from 'react';
import { cn } from '@/lib/utils';

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
    const variants = {
      primary:
        'bg-[#1E3A5F] text-white hover:bg-[#162d4a] shadow-sm disabled:opacity-50',
      secondary:
        'bg-[#2E75B6] text-white hover:bg-[#245f96] shadow-sm disabled:opacity-50',
      outline:
        'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-50',
      ghost: 'text-slate-700 hover:bg-slate-100 disabled:opacity-50',
      danger:
        'bg-rose-600 text-white hover:bg-rose-700 shadow-sm disabled:opacity-50',
    };

    const sizes = {
      sm: 'h-8 px-3 text-xs rounded-md',
      md: 'h-10 px-4 text-sm rounded-lg',
      lg: 'h-11 px-6 text-sm rounded-lg',
    };

    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center gap-2 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2E75B6] disabled:pointer-events-none',
          variants[variant],
          sizes[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';
