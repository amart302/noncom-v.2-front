import { useEffect, useRef, useState } from 'react';

import { removeTokenFromStorage } from '@/shared/lib';
import { Button, Typography } from '@/shared/ui';

import animationPauseUrl from '../assets/animation-pause.svg';
import animationPlayUrl from '../assets/animation-play.svg';
import caretDownUrl from '../assets/caret-down.svg';
import checkUrl from '../assets/check.svg';
import cursorEffectUrl from '../assets/cursor-effect.svg';
import logoutUrl from '../assets/logout.svg';
import userUrl from '../assets/user.svg';
import styles from './account-menu.module.scss';

const themes = [
  { id: 'light', label: 'Светлый' },
  { id: 'dark', label: 'Тёмный' },
  { id: 'green', label: 'Зелёный' },
] as const;

type Theme = (typeof themes)[number]['id'];

export function AccountMenu() {
  const menuRef = useRef<HTMLDetailsElement>(null);
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('noncom.theme');
    return themes.find(({ id }) => id === saved)?.id ?? 'light';
  });

  const [cursorEffect, setCursorEffect] = useState(
    () => localStorage.getItem('noncom.cursor-effect') !== 'false',
  );

  const [animation, setAnimation] = useState(
    () => localStorage.getItem('noncom.animation') !== 'false',
  );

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

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.homeMotion = String(animation);

    return () => {
      delete root.dataset.homeMotion;
    };
  }, [animation]);

  useEffect(() => {
    if (!cursorEffect) return;

    const root = document.documentElement;
    root.dataset.cursorEffect = 'true';

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setCursorEffect(false);
    };

    window.addEventListener('keydown', handleEscape);

    return () => {
      delete root.dataset.cursorEffect;
      window.removeEventListener('keydown', handleEscape);
    };
  }, [cursorEffect]);

  const saveUiPreference = (key: string, value: Theme | boolean) => {
    localStorage.setItem(key, String(value));
  };

  const changeTheme = (nextTheme: Theme) => {
    setTheme(nextTheme);
    saveUiPreference('noncom.theme', nextTheme);
  };

  const changeCursorEffect = (enabled: boolean) => {
    setCursorEffect(enabled);
    saveUiPreference('noncom.cursor-effect', enabled);
  };

  const changeAnimation = (enabled: boolean) => {
    setAnimation(enabled);
    saveUiPreference('noncom.animation', enabled);
  };

  const signOut = () => {
    removeTokenFromStorage();
    if (menuRef.current) menuRef.current.open = false;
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
        >
          Вымышленные данные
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
          onClick={signOut}
        >
          <Typography
            component="span"
            variant="inherit"
            className={styles['account-menu__logout-label']}
          >
            Выйти из системы
          </Typography>
          <img
            className={styles['account-menu__icon']}
            src={logoutUrl}
            alt=""
          />
        </Button>
      </div>
    </details>
  );
}
