import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Button Component
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline' | 'glass';
  size?: 'sm' | 'md' | 'lg';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
    const variants = {
      primary: 'bg-indigo-600 text-white hover:bg-indigo-500 shadow-md shadow-indigo-500/20 border border-transparent',
      secondary: 'bg-slate-100 text-slate-800 hover:bg-slate-200 border border-slate-200 shadow-sm',
      ghost: 'bg-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-100',
      outline: 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 hover:border-slate-400',
      glass: 'bg-white/80 backdrop-blur-md border border-slate-200 text-slate-800 hover:bg-white shadow-sm',
    };

    const sizes = {
      sm: 'px-3 py-1.5 text-xs font-semibold uppercase tracking-wider',
      md: 'px-5 py-2.5 text-sm font-semibold tracking-tight',
      lg: 'px-8 py-3.5 text-base font-bold tracking-tight',
    };

    return (
      <button
        ref={ref}
        className={cn(
          'transition-all duration-200 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 rounded-lg font-sans',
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

// Card Component
export const Card = ({ className, children, ...props }: HTMLMotionProps<"div">) => (
  <motion.div
    {...({
      initial: { opacity: 0, scale: 0.99 },
      whileInView: { opacity: 1, scale: 1 },
      viewport: { once: true },
      transition: { duration: 0.3, ease: 'easeOut' },
      className: cn(
        'bg-white border border-slate-200/80 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow',
        className
      ),
      ...props
    } as any)}
  >
    {children}
  </motion.div>
);

// Badge Component
export const Badge = ({ children, className }: { children?: React.ReactNode; className?: string }) => (
  <span className={cn("px-2.5 py-0.5 rounded-full text-[10px] uppercase font-bold tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-200", className)}>
    {children}
  </span>
);
