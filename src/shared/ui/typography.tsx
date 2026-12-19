import type { ComponentPropsWithoutRef, ElementType } from 'react';

import { cn } from '@/shared/lib';

const variantClasses = {
  screenTitle: 'text-[42px]/12.25 font-bold tracking-[-1.55px]',
  mobileTitle: 'text-[28px]/8.75 font-bold',
  widgetTitle: 'text-[19px]/6 font-semibold',
  metric: 'text-[34px]/11 font-semibold',
  body: 'text-sm/5.25 font-normal',
  bodySmall: 'text-[13px]/4.5 font-normal',
  action: 'text-[13px]/4.5 font-semibold',
  caption: 'text-xs font-normal',
};

type TypographyProps<C extends ElementType> = {
  component?: C;
  variant?: keyof typeof variantClasses;
  className?: string;
} & Omit<ComponentPropsWithoutRef<C>, 'component' | 'variant' | 'className'>;

export function Typography<C extends ElementType = 'p'>({
  component,
  variant = 'body',
  className,
  ...props
}: TypographyProps<C>) {
  const Tag: ElementType = component ?? 'p';
  const classes = cn(
    'text-(--text-primary)',
    variantClasses[variant],
    className,
  );

  return <Tag {...props} className={classes} />;
}
