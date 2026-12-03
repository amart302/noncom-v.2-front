import { useEffect, useRef, useState } from 'react';
import { Link, useOutletContext } from 'react-router';

import { Button, Input, Typography } from '@/shared/ui';

import type { Person } from '../api/people-api';
import calendarUrl from '../assets/calendar.svg';
import chevronUrl from '../assets/chevron.svg';
import phoneUrl from '../assets/phone.svg';
import plusUrl from '../assets/plus.svg';
import { HelpIllustration } from './help-illustration';
import styles from './people-page.module.scss';
import type { PeopleWorkspaceContext } from './people-workspace';

const dateFormatter = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'long' });

const formatBirthDate = (date: string) => date.split('-').reverse().join('.');

export const PeoplePage = () => {
  const {
    createdNumber,
    registry,
    filters,
    updateFilters,
    page,
    setPage,
    reload,
  } = useOutletContext<PeopleWorkspaceContext>();
  const [cityInput, setCityInput] = useState(filters.city);
  const [selected, setSelected] = useState<Person | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const { city, birthDate, cardType, requests, includeRelatives } = filters;
  const result = registry.status === 'ready' ? registry.data : undefined;
  const pageCount = result
    ? Math.max(1, Math.ceil(result.total / result.pageSize))
    : 1;

  useEffect(() => {
    const value = cityInput.trim();
    if (value === city) return;
    const timer = window.setTimeout(() => updateFilters({ city: value }), 300);
    return () => window.clearTimeout(timer);
  }, [cityInput, city, updateFilters]);

  const openDialog = (person: Person) => {
    setSelected(person);
    dialog.current?.showModal();
  };

  const filterControls = [
    {
      id: 'people-city',
      label: 'Город',
      value: cityInput,
      onChange: setCityInput,
      type: 'search',
      placeholder: 'Все города',
    },
    {
      id: 'people-birth-date',
      label: 'Дата рождения',
      value: birthDate,
      onChange: (value: string) => updateFilters({ birthDate: value }),
      type: 'date',
    },
    {
      id: 'people-card-type',
      label: 'Тип карточки',
      value: cardType,
      onChange: (value: string) => updateFilters({ cardType: value }),
      options: [
        ['', 'Взрослые и дети'],
        ['adult', 'Взрослые'],
        ['child', 'Дети'],
      ],
    },
    {
      id: 'people-requests',
      label: 'Обращения',
      value: requests,
      onChange: (value: string) => updateFilters({ requests: value }),
      options: [
        ['', 'Все карточки'],
        ['open', 'Есть открытые'],
        ['closed', 'Открытых нет'],
      ],
    },
  ];

  return (
    <div className={`${styles['people-page']} route-enter`}>
      <header className={styles['people-page__bar']}>
        <Typography
          component="span"
          variant="inherit"
          className={styles['people-page__bar-title']}
        >
          База подопечных
        </Typography>
        <div className={styles['people-page__bar-meta']}>
          <Typography
            component="span"
            variant="inherit"
            className={styles['people-page__database']}
          >
            Общая база
          </Typography>
          <Typography
            component="time"
            variant="inherit"
            className={styles['people-page__today']}
          >
            {dateFormatter.format(new Date())}
          </Typography>
        </div>
      </header>

      <section
        className={styles['people-page__hero']}
        aria-labelledby="people-title"
      >
        <div className={styles['people-page__hero-content']}>
          <Typography
            component="h1"
            variant="h1"
            className={styles['people-page__title']}
            id="people-title"
          >
            База подопечных
          </Typography>
          <Typography
            className={styles['people-page__intro']}
            variant="inherit"
          >
            Общая база фондов. Найдите человека или его родственников перед
            новым обращением.
          </Typography>
          <Link className={styles['people-page__add']} to="/#people/new">
            <img
              className={styles['people-page__add-icon']}
              src={plusUrl}
              alt=""
            />
            <Typography
              component="span"
              variant="inherit"
              className={styles['people-page__add-label']}
            >
              Добавить подопечного
            </Typography>
          </Link>
        </div>

        <figure className={styles['people-page__figure']}>
          <HelpIllustration />
          <Typography
            component="figcaption"
            variant="inherit"
            className={styles['people-page__figure-caption']}
          >
            Подопечный → обращение → помощь
          </Typography>
        </figure>
      </section>

      <section
        className={styles['people-page__filters']}
        aria-label="Фильтры базы"
      >
        {filterControls.map(
          ({ id, label, value, onChange, options, type, placeholder }) => (
            <div className={styles['people-page__filter']} key={id}>
              <Typography
                component="label"
                variant="inherit"
                className={styles['people-page__filter-label']}
                htmlFor={id}
              >
                {label}
              </Typography>
              {options ? (
                <select
                  className={styles['people-page__filter-control']}
                  id={id}
                  value={value}
                  onChange={(event) => onChange(event.target.value)}
                >
                  {options.map(([optionValue, optionLabel]) => (
                    <option
                      className={styles['people-page__filter-option']}
                      key={optionValue}
                      value={optionValue}
                    >
                      {optionLabel}
                    </option>
                  ))}
                </select>
              ) : (
                <Input
                  className={styles['people-page__filter-control']}
                  id={id}
                  type={type}
                  placeholder={placeholder}
                  value={value}
                  onChange={(event) => onChange(event.target.value)}
                />
              )}
            </div>
          ),
        )}
      </section>

      <section
        className={styles['people-page__results']}
        aria-label="Результаты поиска"
      >
        <div className={styles['people-page__summary']}>
          <Typography
            component="span"
            variant="inherit"
            className={styles['people-page__count']}
            aria-live="polite"
          >
            {result &&
              `Карточек найдено: ${result.total} из ${result.totalCards ?? result.total}`}
          </Typography>
          <div className={styles['people-page__relatives']}>
            <Input
              type="checkbox"
              label="Учитывать родственников и представителей"
              checked={includeRelatives}
              onChange={(event) =>
                updateFilters({ includeRelatives: event.target.checked })
              }
            />
          </div>
        </div>

        {createdNumber && (
          <Typography
            role="status"
            variant="inherit"
            className={styles['people-page__empty']}
          >
            Карточка {createdNumber} создана.
          </Typography>
        )}
        {registry.status === 'loading' && (
          <Typography
            role="status"
            variant="inherit"
            className={styles['people-page__empty']}
          >
            Загружаем карточки…
          </Typography>
        )}
        {registry.status === 'error' && (
          <div className={styles['people-page__feedback']}>
            <Typography
              role="alert"
              variant="inherit"
              className={styles['people-page__feedback-text']}
            >
              {registry.message}
            </Typography>
            {registry.retryable && (
              <Button
                variant="outline"
                className={styles['people-page__feedback-button']}
                onClick={reload}
              >
                <Typography
                  component="span"
                  variant="inherit"
                  className={styles['people-page__feedback-text']}
                >
                  Повторить
                </Typography>
              </Button>
            )}
          </div>
        )}

        <ul
          className={styles['people-page__list']}
          aria-label="Карточки подопечных"
        >
          {result?.items.map((person) => (
            <li className={styles['people-page__item']} key={person.id}>
              <Button
                className={styles['people-page__row']}
                variant="ghost"
                size="none"
                onClick={() => openDialog(person)}
              >
                <span className={styles['people-page__identity']}>
                  <Typography
                    component="span"
                    variant="inherit"
                    className={styles['people-page__avatar']}
                    aria-hidden="true"
                  >
                    {person.name
                      .split(/\s+/)
                      .slice(0, 2)
                      .reverse()
                      .map((part) => part[0])
                      .join('')}
                  </Typography>
                  <span className={styles['people-page__details']}>
                    <Typography
                      component="span"
                      variant="inherit"
                      className={styles['people-page__name']}
                    >
                      {person.name}
                    </Typography>
                    <span className={styles['people-page__meta']}>
                      <Typography
                        component="span"
                        variant="inherit"
                        className={styles['people-page__reference']}
                      >
                        {person.number}
                      </Typography>
                      {person.child && (
                        <Typography
                          component="span"
                          variant="inherit"
                          className={styles['people-page__child']}
                        >
                          Ребёнок
                        </Typography>
                      )}
                    </span>
                    <Typography
                      component="time"
                      variant="inherit"
                      className={styles['people-page__meta']}
                      dateTime={person.birthDate}
                    >
                      <img
                        className={styles['people-page__meta-icon']}
                        src={calendarUrl}
                        alt=""
                      />
                      {formatBirthDate(person.birthDate)}
                    </Typography>
                    <Typography
                      component="span"
                      variant="inherit"
                      className={styles['people-page__reference']}
                    >
                      {person.fund}
                    </Typography>
                  </span>
                </span>
                <span className={styles['people-page__details']}>
                  <Typography
                    component="span"
                    variant="inherit"
                    className={styles['people-page__value']}
                  >
                    {person.city || 'Город не указан'}
                  </Typography>
                  {person.phone && (
                    <Typography
                      component="span"
                      variant="inherit"
                      className={styles['people-page__meta']}
                    >
                      <img
                        className={styles['people-page__meta-icon']}
                        src={phoneUrl}
                        alt=""
                      />
                      {person.phone}
                    </Typography>
                  )}
                </span>
                <span className={styles['people-page__details']}>
                  {includeRelatives &&
                    (person.relative ? (
                      <>
                        <Typography
                          component="span"
                          variant="inherit"
                          className={styles['people-page__value']}
                        >
                          {person.relative.name}
                        </Typography>
                        <Typography
                          component="span"
                          variant="inherit"
                          className={styles['people-page__reference']}
                        >
                          {person.relative.role}
                        </Typography>
                      </>
                    ) : (
                      <Typography
                        component="span"
                        variant="inherit"
                        className={styles['people-page__reference']}
                      >
                        Связи не добавлены
                      </Typography>
                    ))}
                </span>
                <Typography
                  component="span"
                  variant="inherit"
                  className={styles['people-page__request-status']}
                >
                  {person.openRequests
                    ? `Открытых: ${person.openRequests}`
                    : 'Открытых нет'}
                </Typography>
                <img
                  className={styles['people-page__row-arrow']}
                  src={chevronUrl}
                  alt=""
                />
              </Button>
            </li>
          ))}
        </ul>
        {result && result.items.length === 0 && (
          <Typography
            variant="inherit"
            className={styles['people-page__empty']}
          >
            Карточки не найдены.
          </Typography>
        )}
        {result && pageCount > 1 && (
          <nav
            className={styles['people-page__pagination']}
            aria-label="Страницы списка подопечных"
          >
            <Button
              variant="outline"
              className={styles['people-page__feedback-button']}
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
            >
              <Typography
                component="span"
                variant="inherit"
                className={styles['people-page__feedback-text']}
              >
                Назад
              </Typography>
            </Button>
            <Typography
              component="span"
              variant="inherit"
              className={styles['people-page__count']}
            >
              Страница {page} из {pageCount}
            </Typography>
            <Button
              variant="outline"
              className={styles['people-page__feedback-button']}
              disabled={page >= pageCount}
              onClick={() => setPage(page + 1)}
            >
              <Typography
                component="span"
                variant="inherit"
                className={styles['people-page__feedback-text']}
              >
                Далее
              </Typography>
            </Button>
          </nav>
        )}
      </section>

      <footer className={styles['people-page__footer']}>
        <Typography
          component="span"
          variant="inherit"
          className={styles['people-page__footer-label']}
        >
          Общая база подопечных
        </Typography>
        <Typography
          component="span"
          variant="inherit"
          className={styles['people-page__footer-note']}
        >
          Изменения хранятся в реестре
        </Typography>
      </footer>

      <dialog
        className={styles['people-page__dialog']}
        ref={dialog}
        aria-labelledby="people-dialog-title"
      >
        <Typography
          component="h2"
          variant="inherit"
          className={styles['people-page__dialog-title']}
          id="people-dialog-title"
        >
          {selected?.name}
        </Typography>
        {selected && (
          <div className={styles['people-page__dialog-details']}>
            <Typography
              variant="inherit"
              className={styles['people-page__dialog-description']}
            >
              {selected.number} · {formatBirthDate(selected.birthDate)} ·{' '}
              {selected.city || 'Город не указан'}
            </Typography>
            <Typography
              variant="inherit"
              className={styles['people-page__dialog-description']}
            >
              {selected.fund}
            </Typography>
          </div>
        )}
        <Button
          className={styles['people-page__dialog-close']}
          variant="outline"
          onClick={() => dialog.current?.close()}
        >
          <Typography
            component="span"
            variant="inherit"
            className={styles['people-page__feedback-text']}
          >
            Закрыть
          </Typography>
        </Button>
      </dialog>
    </div>
  );
};
