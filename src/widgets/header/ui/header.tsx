import { Link } from 'react-router';

import { updateCursorReveal } from '@/shared/lib';
import { Typography } from '@/shared/ui';

import logoUrl from '../assets/noncom-logo.svg';
import { AccountMenu } from './account-menu';

export function Header() {
  return (
    <header className="flex items-center justify-between border-b border-border-subtle px-11 py-5">
      <Link to="/" className="flex shrink-0 items-center gap-3">
        <span
          className="cursor-reveal cursor-reveal--image relative size-8"
          onPointerMove={updateCursorReveal}
        >
          <img
            src={logoUrl}
            alt="noncom-logo"
            className="size-full object-contain filter-[var(--logo-filter,grayscale(1))]"
          />
          <span
            className="cursor-reveal__mask"
            style={{ maskImage: `url("${logoUrl}")` }}
            aria-hidden="true"
          />
        </span>
        <Typography
          component="span"
          variant="inherit"
          className="cursor-reveal font-display text-xl font-semibold"
          onPointerMove={updateCursorReveal}
        >
          Noncom
        </Typography>
      </Link>

      <AccountMenu />
    </header>
  );
}
