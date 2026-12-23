import type { ComponentProps } from 'react';
import type { Link } from 'react-router';

import { cn } from '@/shared/lib';

const buttonVariants = {
  variant: {
    default: 'bg-(--button-primary-background) text-(--button-primary-text)',
    outline:
      'border border-(--border-interface) bg-(--surface-white) text-(--text-primary)',
    soft: 'border border-(--button-soft-border) bg-(--surface-blue-tint) text-(--text-link)',
    ghost: 'bg-transparent text-(--text-primary)',
    panelAction: 'h-9 w-35 justify-end bg-transparent p-0 text-(--text-link)',
    link: 'h-auto bg-transparent p-0 text-(--text-link)',
  },
  size: {
    md: 'h-10 px-3 text-[13px]/4.5 font-semibold',
    lg: 'h-11 px-3 text-sm/4.75 font-semibold',
    xl: 'h-12 px-3 text-sm/5 font-semibold',
    icon: 'size-10 p-0',
  },
};

type ButtonStyleProps = {
  variant?: keyof typeof buttonVariants.variant;
  size?: keyof typeof buttonVariants.size;
};

type ButtonProps = ButtonStyleProps &
  (
    | ({ component?: 'button' } & ComponentProps<'button'>)
    | ({ component: typeof Link } & ComponentProps<typeof Link>)
  );

export function Button({
  variant = 'default',
  size = 'md',
  className,
  ...props
}: ButtonProps) {
  const classes = cn(
    'flex w-fit items-center justify-center gap-2 whitespace-nowrap rounded-lg cursor-pointer',
    'disabled:cursor-default disabled:opacity-50',
    buttonVariants.size[size],
    buttonVariants.variant[variant],
    className,
  );

  if ('to' in props) {
    const { component: Component, ...linkProps } = props;
    return <Component {...linkProps} className={classes} />;
  }

  const {
    component: Component = 'button',
    type = 'button',
    ...buttonProps
  } = props;
  return <Component {...buttonProps} type={type} className={classes} />;
}
