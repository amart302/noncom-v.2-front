import type { ComponentProps } from 'react';
import type { Link } from 'react-router';

import { cn } from '@/shared/lib';

const variants = {
  default: 'bg-slate-900 text-white',
  outline: 'border border-current',
  ghost: 'bg-transparent',
  link: 'bg-transparent p-0 text-blue-600 hover:underline',
};

const sizes = {
  sm: 'px-2 py-1',
  md: 'px-3 py-2',
  lg: 'px-4 py-3',
};

type ButtonStyleProps = {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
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
    'inline-flex rounded-md cursor-pointer disabled:opacity-50',
    sizes[size],
    variants[variant],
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
