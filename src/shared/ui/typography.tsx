import type { ComponentPropsWithoutRef, ElementType } from 'react';

type TypographyVariant =
  'display' | 'caption' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'p' | 'inherit';

const variantClasses: Record<TypographyVariant, string> = {
  display: 'font-display text-[clamp(24px,6.5vw,100px)] font-extrabold',
  caption: 'text-[11px] font-[450]',
  h1: 'font-display text-[29px] font-[550]',
  h2: 'font-display text-[26px] font-bold',
  h3: 'font-display text-[24px] font-semibold',
  h4: 'text-[22px] font-[450]',
  h5: 'font-display text-[18px] font-medium',
  p: 'text-[16px] font-[450]',
  inherit: '',
};

type TypographyOwnProps<C extends ElementType> = {
  component?: C;
  variant?: TypographyVariant;
  className?: string;
};

type TypographyProps<C extends ElementType = 'p'> = TypographyOwnProps<C> &
  Omit<ComponentPropsWithoutRef<C>, keyof TypographyOwnProps<C>>;

export function Typography<C extends ElementType = 'p'>({
  component,
  variant = 'p',
  className,
  ...props
}: TypographyProps<C>) {
  const Tag: ElementType = component ?? 'p';
  const classes = [variantClasses[variant], className]
    .filter(Boolean)
    .join(' ');

  return <Tag {...props} className={classes} />;
}
