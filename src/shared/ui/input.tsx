import { type ComponentProps, type ReactNode, useId } from 'react';

import { cn } from '@/shared/lib';

import { Typography } from './typography';

const inputVariants = {
  variant: {
    outline: 'bg-(--surface-white)',
    filled: 'bg-(--input-background)',
  },
  size: {
    default: 'h-9',
    lg: 'h-10',
  },
};

type InputProps = ComponentProps<'input'> & {
  label?: string;
  error?: string;
  variant?: keyof typeof inputVariants.variant;
  inputSize?: keyof typeof inputVariants.size;
  endIcon?: ReactNode;
};

export function Input({
  id,
  label,
  error,
  variant = 'outline',
  inputSize = 'default',
  endIcon,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  className,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;
  const descriptionIds = [describedBy, error ? errorId : undefined]
    .filter(Boolean)
    .join(' ');

  const classes = [
    'flex items-center justify-between gap-2 rounded-lg px-4 inset-ring focus-within:inset-ring-(--focus-ring)',
    inputVariants.variant[variant],
    inputVariants.size[inputSize],
    error ? 'inset-ring-(--field-error-color)' : 'inset-ring-(--input-border)',
  ].join(' ');

  return (
    <div className={cn('flex w-full flex-col gap-1', className)}>
      {label && (
        <Typography
          component="label"
          htmlFor={inputId}
          variant="caption"
          className="font-medium"
        >
          {label}
        </Typography>
      )}

      <div className={classes}>
        <input
          {...props}
          id={inputId}
          aria-describedby={descriptionIds || undefined}
          aria-invalid={error ? true : invalid}
          className="flex-1 text-[13px] text-(--text-primary) placeholder:text-(--text-secondary) focus:outline-none disabled:opacity-50"
        />

        {endIcon ? endIcon : null}
      </div>

      {error && (
        <Typography
          id={errorId}
          component="span"
          variant="body"
          className="text-(--field-error-color)"
        >
          {error}
        </Typography>
      )}
    </div>
  );
}
