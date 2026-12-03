import { useEffect, useRef, useState } from 'react';

import { useSession } from '@/features/auth/session-context';
import { Button, Typography } from '@/shared/ui';

import animationPauseUrl from '../assets/animation-pause.svg';
import animationPlayUrl from '../assets/animation-play.svg';
import caretDownUrl from '../assets/caret-down.svg';
import checkUrl from '../assets/check.svg';
import cursorEffectUrl from '../assets/cursor-effect.svg';
import logoutUrl from '../assets/logout.svg';
import userUrl from '../assets/user.svg';
import styles from './account-menu.module.scss';
import { themes, type useAppearanceSettings } from './use-appearance-settings';

export const AccountMenu = ({
  appearance,
  organizationName,
}: {
  appearance: ReturnType<typeof useAppearanceSettings>;
  organizationName?: string;
}) => {
  const menuRef = useRef<HTMLDetailsElement>(null);
  const { endSession } = useSession();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [logoutError, setLogoutError] = useState(false);
  const {
    theme,
    cursorEffect,
    animation,
    changeTheme,
    changeCursorEffect,
    changeAnimation,
  } = appearance;

  useEffect(() => {
    const closeOnOutsideClick = (event: MouseEvent) => {
      const menu = menuRef.current;
      if (menu?.open && !event.composedPath().includes(menu)) {
        menu.open = false;
      }
    };

    document.addEventListener('click', closeOnOutsideClick, true);
    return () =>
      document.removeEventListener('click', closeOnOutsideClick, true);
  }, []);

  const signOut = async () => {
    setLogoutError(false);
    setIsSigningOut(true);
    try {
      await endSession();
    } catch {
      setLogoutError(true);
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <details className={styles['account-menu']} ref={menuRef}>
      <summary className={styles['account-menu__trigger']}>
        <img
          className={styles['account-menu__user-icon']}
          src={userUrl}
          alt=""
        />
        <Typography
          component="span"
          variant="inherit"
          className={styles['account-menu__label']}
          title={organizationName}
        >
          {organizationName ?? 'Аккаунт'}
        </Typography>
        <img
          className={styles['account-menu__caret']}
          src={caretDownUrl}
          alt=""
        />
      </summary>

      <div className={styles['account-menu__panel']}>
        <Typography
          component="h2"
          variant="inherit"
          className={styles['account-menu__heading']}
          id="account-menu-theme"
        >
          Тема оформления
        </Typography>
        <div
          className={styles['account-menu__themes']}
          role="group"
          aria-labelledby="account-menu-theme"
        >
          {themes.map(({ id, label }) => (
            <Button
              key={id}
              className={styles['account-menu__theme']}
              variant="ghost"
              size="none"
              aria-pressed={theme === id}
              onClick={() => changeTheme(id)}
            >
              {theme === id && (
                <img
                  className={styles['account-menu__theme-check']}
                  src={checkUrl}
                  alt=""
                />
              )}
              <span
                className={`${styles['account-menu__swatch']} ${styles[`account-menu__swatch--${id}`]}`}
                aria-hidden="true"
              />
              <Typography
                component="span"
                variant="inherit"
                className={styles['account-menu__theme-label']}
              >
                {label}
              </Typography>
            </Button>
          ))}
        </div>

        <div className={styles['account-menu__controls']}>
          <Button
            className={styles['account-menu__control']}
            variant="ghost"
            size="none"
            aria-label="Эффект курсора"
            aria-pressed={cursorEffect}
            onClick={() => changeCursorEffect(!cursorEffect)}
          >
            <img
              className={`${styles['account-menu__icon']} ${styles['account-menu__icon--cursor']}`}
              src={cursorEffectUrl}
              alt=""
            />
            <Typography
              component="span"
              variant="inherit"
              className={styles['account-menu__control-label']}
            >
              {cursorEffect ? 'Обычный курсор' : 'Эффект курсора'}
            </Typography>
          </Button>
          <Button
            className={styles['account-menu__control']}
            variant="ghost"
            size="none"
            aria-label="Анимация"
            aria-pressed={animation}
            onClick={() => changeAnimation(!animation)}
          >
            <img
              className={`${styles['account-menu__icon']} ${styles['account-menu__icon--animation']}`}
              src={animation ? animationPauseUrl : animationPlayUrl}
              alt=""
            />
            <Typography
              component="span"
              variant="inherit"
              className={styles['account-menu__control-label']}
            >
              {animation ? 'Анимация включена' : 'Анимация выключена'}
            </Typography>
          </Button>
        </div>

        <Button
          className={styles['account-menu__logout']}
          variant="ghost"
          size="none"
          onClick={() => void signOut()}
          disabled={isSigningOut}
        >
          <Typography
            component="span"
            variant="inherit"
            className={styles['account-menu__logout-label']}
          >
            {isSigningOut ? 'Выходим…' : 'Выйти из системы'}
          </Typography>
          <img
            className={styles['account-menu__icon']}
            src={logoutUrl}
            alt=""
          />
        </Button>
        {logoutError && (
          <Typography
            role="alert"
            variant="inherit"
            className={styles['account-menu__logout-error']}
          >
            Не удалось выйти. Попробуйте ещё раз.
          </Typography>
        )}
      </div>
    </details>
  );
};
