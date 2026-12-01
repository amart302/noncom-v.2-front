import './home-page.scss';

import { Link } from 'react-router';

import { updateCursorReveal } from '@/shared/lib';
import { Typography } from '@/shared/ui';

import { HomeBackground } from './home-background';

const sections = [
  { to: '/people', title: 'Люди', description: 'Подопечные, семьи и связи' },
  {
    to: '/requests',
    title: 'Обращения',
    description: 'От заявки до результата',
  },
  { to: '/tools', title: 'Инструменты', description: 'Всё для работы фонда' },
];

function Arrow({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path className="home-page__arrow-path" d="M4 20 20 4M7 4h13v13" />
    </svg>
  );
}

export function HomePage() {
  return (
    <main className="home-page">
      <HomeBackground />
      <h1 className="home-page__heading sr-only">
        Безликие — общая база фондов
      </h1>

      <div className="home-page__intro">
        <Typography
          variant="h4"
          className="home-page__intro-text cursor-reveal"
          onPointerMove={updateCursorReveal}
        >
          В центре помощи —<br className="home-page__intro-break" />
          человек.
        </Typography>
        <Link to="/my-day" className="home-page__day-link">
          Перейти в мой день
          <Arrow className="home-page__small-arrow" />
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
            <Arrow className="home-page__section-arrow" />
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
          Демо · вымышленные данные
        </span>
        <Link to="/contacts" className="home-page__contacts-link">
          Контакты <Arrow className="home-page__small-arrow" />
        </Link>
        <span className="home-page__cursor-hint">Esc — обычный курсор</span>
      </footer>
    </main>
  );
}
