import { Link } from 'react-router';

import { updateCursorReveal } from '@/shared/lib';
import { Typography } from '@/shared/ui';

import arrowUrl from '../assets/arrow-up-right.svg';
import { HomeBackground } from './home-background';
import styles from './home-page.module.scss';

const sections = [
  { to: '/#people', title: 'Люди', description: 'Подопечные, семьи и связи' },
  {
    to: '/#requests',
    title: 'Обращения',
    description: 'От заявки до результата',
  },
  { to: '/#tools', title: 'Инструменты', description: 'Всё для работы фонда' },
];

export function HomePage() {
  return (
    <main className={`${styles['home-page']} route-enter`}>
      <HomeBackground />
      <h1 className={styles['home-page__heading']}>Общая база фондов</h1>

      <div className={styles['home-page__intro']}>
        <Typography
          variant="h4"
          className={`${styles['home-page__intro-text']} cursor-reveal`}
          onPointerMove={updateCursorReveal}
        >
          В центре помощи —<br className={styles['home-page__intro-break']} />
          человек.
        </Typography>
        <Link to="/#my-day" className={styles['home-page__day-link']}>
          Перейти в мой день
          <img
            className={styles['home-page__small-arrow']}
            src={arrowUrl}
            alt=""
          />
        </Link>
      </div>

      <nav
        className={styles['home-page__navigation']}
        aria-label="Разделы базы"
      >
        {sections.map(({ to, title, description }) => (
          <Link key={to} to={to} className={styles['home-page__section']}>
            <Typography
              component="span"
              variant="display"
              className={styles['home-page__section-title']}
            >
              <span className={styles['home-page__section-title-label']}>
                {title}
              </span>
              <span
                className={`${styles['home-page__section-title-letters']} cursor-reveal`}
                aria-hidden="true"
                onPointerMove={updateCursorReveal}
              >
                {Array.from(title.toLocaleUpperCase('ru'), (letter, index) => (
                  <span
                    key={index}
                    className={styles['home-page__section-letter']}
                    data-letter={letter}
                  >
                    <span className={styles['home-page__section-letter-glyph']}>
                      {letter}
                    </span>
                  </span>
                ))}
              </span>
            </Typography>
            <img
              className={styles['home-page__section-arrow']}
              src={arrowUrl}
              alt=""
            />
            <Typography
              component="span"
              variant="caption"
              className={styles['home-page__section-caption']}
            >
              {description}
            </Typography>
          </Link>
        ))}
      </nav>

      <footer className={styles['home-page__footer']}>
        <span className={styles['home-page__footer-label']}>
          Общая база фондов{' '}
          <span
            className={styles['home-page__footer-separator']}
            aria-hidden="true"
          >
            /
          </span>{' '}
          Вымышленные данные
        </span>
        <Link to="/#contacts" className={styles['home-page__contacts-link']}>
          Контакты{' '}
          <img
            className={styles['home-page__small-arrow']}
            src={arrowUrl}
            alt=""
          />
        </Link>
        <span className={styles['home-page__cursor-hint']}>
          Esc — обычный курсор
        </span>
      </footer>
    </main>
  );
}
