import type { ComponentPropsWithoutRef, ElementType } from 'react';

import { cn } from '@/shared/lib';

const variantClasses = {
  h1: 'text-4xl font-bold',
  h2: 'text-3xl font-bold',
  h3: 'text-2xl font-semibold',
  h4: 'text-xl font-semibold',
  h5: 'text-lg font-medium',
  p: 'text-base font-normal',
};

type TypographyProps<C extends ElementType> = {
  component?: C;
  variant?: keyof typeof variantClasses;
  className?: string;
} & Omit<ComponentPropsWithoutRef<C>, 'component' | 'variant' | 'className'>;

export function Typography<C extends ElementType = 'p'>({
  component,
  variant = 'p',
  className,
  ...props
}: TypographyProps<C>) {
  const Tag: ElementType = component ?? 'p';
  const classes = cn(variantClasses[variant], className);

  return <Tag {...props} className={classes} />;
}
