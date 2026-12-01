import './header.scss';

import { Link, useMatch } from 'react-router';

import { updateCursorReveal } from '@/shared/lib';
import { Input, Typography } from '@/shared/ui';

import logoUrl from '../assets/noncom-logo.svg';
import searchUrl from '../assets/search.svg';
import { AccountMenu } from './account-menu';

export function Header() {
  const isHome = Boolean(useMatch('/'));

  return (
    <header className={isHome ? 'header' : 'header header--inner'}>
      <Link to="/" className="header__brand">
        <span
          className="header__logo cursor-reveal cursor-reveal--image"
          onPointerMove={updateCursorReveal}
        >
          <img src={logoUrl} alt="noncom-logo" className="header__logo-image" />
          <span
            className="header__logo-mask cursor-reveal__mask"
            style={{ maskImage: `url("${logoUrl}")` }}
            aria-hidden="true"
          />
        </span>
        <Typography
          component="span"
          variant="inherit"
          className="header__brand-name cursor-reveal"
          onPointerMove={updateCursorReveal}
        >
          Noncom
        </Typography>
      </Link>

      {!isHome && (
        <div className="header__search" role="search">
          <img className="header__search-icon" src={searchUrl} alt="" />
          <Input
            className="header__search-input"
            type="search"
            aria-label="Поиск по базе"
            placeholder="ФИО, телефон, дата рождения или родственник"
          />
        </div>
      )}

      <AccountMenu />
    </header>
  );
}
