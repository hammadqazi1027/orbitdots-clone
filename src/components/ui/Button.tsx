import { forwardRef, ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost' | 'danger' | 'secondary';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', isLoading, children, disabled, ...props }, ref) => {
    const baseStyles =
      'inline-flex items-center justify-center rounded-xl font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/35 disabled:cursor-not-allowed disabled:opacity-50';

    const variants = {
      primary:
        'border border-transparent bg-[#7C3AED] text-white shadow-[0_12px_30px_rgba(124,58,237,0.35)] hover:bg-[#6D28D9] hover:shadow-[0_16px_36px_rgba(124,58,237,0.45)]',
      secondary:
        'border border-[#2A2A35] bg-[#13131A] text-zinc-200 hover:border-[#7C3AED]/80 hover:text-white',
      ghost: 'border border-[#2A2A35] bg-transparent text-zinc-300 hover:bg-[#13131A] hover:text-white',
      danger: 'border border-red-500/50 bg-red-500/20 text-red-200 hover:bg-red-500/30 hover:text-red-100',
    };
    const sizes = {
      sm: 'px-3 py-1.5 text-xs',
      md: 'px-4 py-2 text-sm',
      lg: 'px-5 py-2.5 text-base',
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? (
          <svg
            className="-ml-1 mr-2 h-4 w-4 animate-spin"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.372 0 0 5.372 0 12h4z"
            />
          </svg>
        ) : null}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
