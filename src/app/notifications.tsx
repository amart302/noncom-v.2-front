import { type CSSProperties, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Toaster } from 'sonner';

import styles from './styles/notifications.module.scss';

const colors = {
  '--normal-bg': 'var(--menu-background)',
  '--normal-border': 'var(--border-subtle)',
  '--normal-text': 'var(--text-primary)',
} as CSSProperties;

export const Notifications = () => {
  const [host] = useState(() => document.createElement('div'));

  useEffect(() => {
    const placeHost = () => {
      // Native modal dialogs make everything outside them inert.
      const dialog = Array.from(document.querySelectorAll('dialog:modal')).at(
        -1,
      );
      const parent = dialog ?? document.body;
      if (host.parentElement !== parent) parent.append(host);
    };

    placeHost();
    const observer = new MutationObserver(placeHost);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributeFilter: ['open'],
    });

    return () => {
      observer.disconnect();
      host.remove();
    };
  }, [host]);

  return createPortal(
    <Toaster
      className={styles.notifications}
      position="top-right"
      offset={24}
      mobileOffset={12}
      duration={4000}
      closeButton
      containerAriaLabel="Уведомления"
      style={colors}
      toastOptions={{
        closeButtonAriaLabel: 'Закрыть уведомление',
        classNames: {
          toast: styles.notifications__item,
          closeButton: styles.notifications__close,
          icon: styles.notifications__icon,
        },
      }}
    />,
    host,
  );
};
