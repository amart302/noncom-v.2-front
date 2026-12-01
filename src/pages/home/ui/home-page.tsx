import './home-page.scss';

import { Link } from 'react-router';

import { updateCursorReveal } from '@/shared/lib';
import { Typography } from '@/shared/ui';

import arrowUrl from '../assets/arrow-up-right.svg';
import { HomeBackground } from './home-background';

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
    <main className="home-page route-enter">
      <HomeBackground />
      <h1 className="home-page__heading sr-only">Общая база фондов</h1>

      <div className="home-page__intro">
        <Typography
          variant="h4"
          className="home-page__intro-text cursor-reveal"
          onPointerMove={updateCursorReveal}
        >
          В центре помощи —<br className="home-page__intro-break" />
          человек.
        </Typography>
        <Link to="/#my-day" className="home-page__day-link">
          Перейти в мой день
          <img className="home-page__small-arrow" src={arrowUrl} alt="" />
        </Link>
      </div>

      <nav className="home-page__navigation" aria-label="Разделы базы">
        {sections.map(({ to, title, description }) => (
          <Link key={to} to={to} className="home-page__section">
            <Typography
              component="span"
              variant="display"
              className="home-page__section-title"
            >
              <span className="home-page__section-title-label sr-only">
                {title}
              </span>
              <span
                className="home-page__section-title-letters cursor-reveal"
                aria-hidden="true"
                onPointerMove={updateCursorReveal}
              >
                {Array.from(title.toLocaleUpperCase('ru'), (letter, index) => (
                  <span
                    key={index}
                    className="home-page__section-letter"
                    data-letter={letter}
                  >
                    <span className="home-page__section-letter-glyph">
                      {letter}
                    </span>
                  </span>
                ))}
              </span>
            </Typography>
            <img className="home-page__section-arrow" src={arrowUrl} alt="" />
            <Typography
              component="span"
              variant="caption"
              className="home-page__section-caption"
            >
              {description}
            </Typography>
          </Link>
        ))}
      </nav>

      <footer className="home-page__footer">
        <span className="home-page__footer-label">
          Общая база фондов{' '}
          <span className="home-page__footer-separator" aria-hidden="true">
            /
          </span>{' '}
          Вымышленные данные
        </span>
        <Link to="/#contacts" className="home-page__contacts-link">
          Контакты{' '}
          <img className="home-page__small-arrow" src={arrowUrl} alt="" />
        </Link>
        <span className="home-page__cursor-hint">Esc — обычный курсор</span>
      </footer>
    </main>
  );
}
