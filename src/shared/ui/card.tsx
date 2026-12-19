import type { ComponentPropsWithoutRef, ElementType } from 'react';

import { cn } from '@/shared/lib';

type CardProps<C extends ElementType> = {
  component?: C;
  className?: string;
} & Omit<ComponentPropsWithoutRef<C>, 'component' | 'className'>;

export function Card<C extends ElementType = 'section'>({
  component,
  className,
  ...props
}: CardProps<C>) {
  const Tag: ElementType = component ?? 'section';
  const classes = cn(
    'rounded-2xl bg-(--surface-white) shadow-[inset_0_0_0_1px_var(--border-card)]',
    className,
  );

  return <Tag {...props} className={classes} />;
}
