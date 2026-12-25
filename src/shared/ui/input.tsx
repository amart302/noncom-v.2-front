import { type ComponentProps, type ReactNode, useId } from 'react';

import { cn } from '@/shared/lib';

import { Typography } from './typography';

type InputProps = ComponentProps<'input'> & {
  label?: string;
  error?: string;
  endIcon?: ReactNode;
};

export function Input({
  id,
  label,
  error,
  endIcon,
  className,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;
  const descriptionIds = [describedBy, error ? errorId : undefined]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={cn('flex w-full flex-col gap-1', className)}>
      {label && (
        <Typography component="label" htmlFor={inputId}>
          {label}
        </Typography>
      )}

      <div
        className={cn(
          'flex items-center rounded-md border focus-within:outline-2',
          error ? 'border-red-500' : 'border-slate-300',
        )}
      >
        <input
          {...props}
          id={inputId}
          className="min-w-0 flex-1 px-3 py-2 outline-none disabled:opacity-50"
          aria-invalid={error ? true : invalid}
          aria-describedby={descriptionIds || undefined}
        />
        {endIcon && <div className="shrink-0 pr-3">{endIcon}</div>}
      </div>

      {error && (
        <Typography
          component="span"
          id={errorId}
          className="text-sm text-red-600"
        >
          {error}
        </Typography>
      )}
    </div>
  );
}
