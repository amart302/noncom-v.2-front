import { Link, useMatch } from 'react-router';

import { useSession } from '@/features/auth/session-context';
import { updateCursorReveal } from '@/shared/lib';
import { Input, Typography } from '@/shared/ui';

import logoUrl from '../assets/noncom-logo.svg';
import searchUrl from '../assets/search.svg';
import { AccountMenu } from './account-menu';
import styles from './header.module.scss';
import { useAppearanceSettings } from './use-appearance-settings';
import { useOrganizationName } from './use-organization-name';

export const Header = () => {
  const isHome = Boolean(useMatch('/'));
  const { session } = useSession();
  const appearance = useAppearanceSettings();
  const organizationName = useOrganizationName(
    session.status === 'authenticated'
      ? session.user.organization_id
      : undefined,
  );

  return (
    <header
      className={
        isHome ? styles.header : `${styles.header} ${styles['header--inner']}`
      }
    >
      <Link to="/" className={styles.header__brand}>
        <span
          className={`${styles.header__logo} cursor-reveal cursor-reveal--image`}
          onPointerMove={updateCursorReveal}
        >
          <img
            src={logoUrl}
            alt="noncom-logo"
            className={styles['header__logo-image']}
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
          className={`${styles['header__brand-name']} cursor-reveal`}
          onPointerMove={updateCursorReveal}
        >
          Noncom
        </Typography>
      </Link>

      {!isHome && (
        <div className={styles.header__search} role="search">
          <img
            className={styles['header__search-icon']}
            src={searchUrl}
            alt=""
          />
          <Input
            className={styles['header__search-input']}
            type="search"
            aria-label="Поиск по базе"
            placeholder="ФИО, телефон, дата рождения или родственник"
          />
        </div>
      )}

      {session.status === 'authenticated' && (
        <AccountMenu
          appearance={appearance}
          organizationName={organizationName}
        />
      )}
      {(session.status === 'anonymous' || session.status === 'unavailable') && (
        <Typography
          component={Link}
          to="/#sign-in"
          variant="inherit"
          className={styles['header__sign-in']}
        >
          Войти
        </Typography>
      )}
    </header>
  );
};
