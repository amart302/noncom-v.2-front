import type { ComponentPropsWithoutRef, ElementType } from 'react';

import { cn } from '@/shared/lib';

const variantClasses = {
  screenTitle: 'text-[42px]/[49px] font-bold tracking-[-1.55px]',
  mobileTitle: 'text-[28px]/[35px] font-bold',
  widgetTitle: 'text-[19px]/[24px] font-semibold',
  metric: 'text-[34px]/[44px] font-semibold',
  body: 'text-[14px]/[21px] font-normal',
  action: 'text-[13px]/[18px] font-semibold',
  caption: 'text-[12px]/[16px] font-normal',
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
