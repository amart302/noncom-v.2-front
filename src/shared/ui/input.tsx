import { type ComponentProps, type ReactNode, useId } from 'react';

import { cn } from '@/shared/lib';

import { Typography } from './typography';

const inputVariants = {
  variant: {
    outline: 'bg-(--surface-white)',
    filled: 'bg-(--input-background)',
  },
  size: {
    default: 'h-9 px-4',
    lg: 'h-10 px-4',
    xl: 'h-12 px-3.25',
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

  const large = inputSize === 'xl';
  const classes = [
    'flex items-center justify-between gap-2 rounded-lg inset-ring focus-within:inset-ring-(--focus-ring)',
    inputVariants.variant[variant],
    inputVariants.size[inputSize],
    error ? 'inset-ring-(--field-error-color)' : 'inset-ring-(--input-border)',
  ].join(' ');

  return (
    <div
      className={cn(
        'flex w-full flex-col',
        large ? 'gap-2' : 'gap-1',
        className,
      )}
    >
      {label && (
        <Typography
          component="label"
          htmlFor={inputId}
          variant="caption"
          className={cn('font-medium', large && 'text-sm/5')}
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
          className={cn(
            'min-w-0 flex-1 text-(--text-primary) placeholder:text-(--text-secondary) focus:outline-none disabled:opacity-50',
            large ? 'text-sm/5' : 'text-[13px]',
          )}
        />

        {endIcon ? endIcon : null}
      </div>

      {error && (
        <Typography
          id={errorId}
          component="span"
          variant="caption"
          className="text-(--field-error-color)"
        >
          {error}
        </Typography>
      )}
    </div>
  );
}
