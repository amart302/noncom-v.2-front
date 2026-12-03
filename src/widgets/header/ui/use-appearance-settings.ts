import { useEffect, useState } from 'react';

export const themes = [
  { id: 'light', label: 'Светлый' },
  { id: 'dark', label: 'Тёмный' },
  { id: 'green', label: 'Зелёный' },
] as const;

type Theme = (typeof themes)[number]['id'];

export const useAppearanceSettings = () => {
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

  return {
    theme,
    cursorEffect,
    animation,
    changeTheme,
    changeCursorEffect,
    changeAnimation,
  };
};
