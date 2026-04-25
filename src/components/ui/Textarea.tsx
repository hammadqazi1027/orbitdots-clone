import { forwardRef, TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, id, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-zinc-300">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={id}
          className={cn(
            'w-full resize-none rounded-xl border border-[#2A2A35] bg-[#0A0A0F] px-4 py-3 text-zinc-100',
            'transition-all duration-200 placeholder:text-zinc-500',
            'focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/35 focus:border-[#7C3AED]',
            error && 'border-red-500/70 focus:border-red-500 focus:ring-red-500/30',
            className
          )}
          {...props}
        />
        {error && <p className="mt-1.5 text-sm text-red-300">{error}</p>}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';
