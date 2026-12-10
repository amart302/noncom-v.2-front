import { useId, useState } from 'react';
import { Link, matchPath, useLocation } from 'react-router';

import { Button, Typography } from '@/shared/ui';

import collapseUrl from '../assets/collapse.svg';
import homeUrl from '../assets/home.svg';
import newsUrl from '../assets/news.svg';
import peopleUrl from '../assets/people.svg';
import styles from './sidebar.module.scss';

const sections = [
  { path: '/', to: '/', label: 'Главная', icon: homeUrl },
  {
    path: '/people',
    to: '/#people',
    label: 'База подопечных',
    icon: peopleUrl,
  },
  { path: '/news', to: '/#news', label: 'Новости', icon: newsUrl },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const navigationId = useId();
  const { pathname } = useLocation();

  return (
    <aside
      className={
        collapsed
          ? `${styles.sidebar} ${styles['sidebar--collapsed']}`
          : styles.sidebar
      }
    >
      <div className={styles['sidebar__heading']}>
        {!collapsed && (
          <Typography
            component="span"
            variant="inherit"
            className={styles['sidebar__title']}
          >
            Работа фонда
          </Typography>
        )}
        <Button
          className={styles['sidebar__toggle']}
          size="none"
          variant="ghost"
          aria-controls={navigationId}
          aria-expanded={!collapsed}
          aria-label={
            collapsed ? 'Развернуть боковую панель' : 'Свернуть боковую панель'
          }
          onClick={() => setCollapsed(!collapsed)}
        >
          <img
            className={styles['sidebar__toggle-icon']}
            src={collapseUrl}
            alt=""
          />
        </Button>
      </div>

      <nav
        className={styles['sidebar__navigation']}
        id={navigationId}
        aria-label="Работа фонда"
      >
        {sections.map(({ path, to, label, icon }) => (
          <Link
            key={to}
            to={to}
            className={styles['sidebar__link']}
            aria-label={label}
            aria-current={
              matchPath({ path, end: path === '/' }, pathname)
                ? 'page'
                : undefined
            }
            title={collapsed ? label : undefined}
          >
            <img className={styles['sidebar__link-icon']} src={icon} alt="" />
            {!collapsed && (
              <Typography
                component="span"
                variant="inherit"
                className={styles['sidebar__link-label']}
              >
                {label}
              </Typography>
            )}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
