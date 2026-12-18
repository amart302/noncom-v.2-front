import type { ComponentProps } from 'react';

import { cn } from '@/shared/lib';

const buttonVariants = {
  variant: {
    default: 'bg-(--button-primary-background) text-(--button-primary-text)',
    outline:
      'border border-(--border-interface) bg-(--surface-white) text-(--text-primary)',
    soft: 'border border-(--button-soft-border) bg-(--surface-blue-tint) text-(--text-link)',
    ghost: 'bg-transparent text-(--text-primary)',
  },
  size: {
    md: 'h-10 px-3 text-[13px]/[18px] font-semibold',
    lg: 'h-11 px-3 text-[14px]/[19px] font-semibold',
    icon: 'size-10 p-0',
  },
};

type ButtonProps = ComponentProps<'button'> & {
  variant?: keyof typeof buttonVariants.variant;
  size?: keyof typeof buttonVariants.size;
};

export function Button({
  variant = 'default',
  size = 'md',
  type = 'button',
  className,
  ...props
}: ButtonProps) {
  const classes = cn(
    'flex w-fit items-center justify-center gap-2 whitespace-nowrap rounded-lg cursor-pointer',
    'disabled:opacity-50',
    buttonVariants.variant[variant],
    buttonVariants.size[size],
    className,
  );

  return <button {...props} type={type} className={classes} />;
}
