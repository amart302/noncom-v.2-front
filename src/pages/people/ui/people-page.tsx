import { useRef, useState } from 'react';
import { Link, useOutletContext } from 'react-router';

import { Button, Input, Typography } from '@/shared/ui';

import calendarUrl from '../assets/calendar.svg';
import chevronUrl from '../assets/chevron.svg';
import phoneUrl from '../assets/phone.svg';
import plusUrl from '../assets/plus.svg';
import type { Person } from './demo-people';
import { HelpIllustration } from './help-illustration';
import styles from './people-page.module.scss';
import type { PeopleWorkspaceContext } from './people-workspace';
import { getDocument } from './person-draft';

const dateFormatter = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'long' });

function formatBirthDate(date: string) {
  return date.split('-').reverse().join('.');
}

export function PeoplePage() {
  const { people } = useOutletContext<PeopleWorkspaceContext>();
  const [city, setCity] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [cardType, setCardType] = useState('');
  const [requests, setRequests] = useState('');
  const [includeRelatives, setIncludeRelatives] = useState(true);
  const [selected, setSelected] = useState<Person | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const cities = Array.from(
    new Set(people.map((person) => person.city).filter(Boolean)),
  ).sort((first, second) => first.localeCompare(second, 'ru'));
  const filteredPeople = people.filter((person) => {
    return (
      (!city || person.city === city) &&
      (!birthDate || person.birthDate === birthDate) &&
      (!cardType || Boolean(person.child) === (cardType === 'child')) &&
      (!requests || Boolean(person.openRequests) === (requests === 'open'))
    );
  });

  const openDialog = (person: Person) => {
    setSelected(person);
    dialog.current?.showModal();
  };

  const filters = [
    {
      id: 'people-city',
      label: 'Город',
      value: city,
      onChange: setCity,
      options: [['', 'Все города'], ...cities.map((name) => [name, name])],
    },
    {
      id: 'people-birth-date',
      label: 'Дата рождения',
      value: birthDate,
      onChange: setBirthDate,
      options: null,
    },
    {
      id: 'people-card-type',
      label: 'Тип карточки',
      value: cardType,
      onChange: setCardType,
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
      onChange: setRequests,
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
        {filters.map(({ id, label, value, onChange, options }) => (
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
                type="date"
                lang="ru"
                value={value}
                onChange={(event) => onChange(event.target.value)}
              />
            )}
          </div>
        ))}
      </section>

      <div className={styles['people-page__summary']}>
        <Typography
          component="span"
          variant="inherit"
          className={styles['people-page__count']}
          aria-live="polite"
        >
          {filteredPeople.length} из {people.length} карточек
        </Typography>
        <label className={styles['people-page__relatives']}>
          <input
            className={styles['people-page__checkbox']}
            type="checkbox"
            checked={includeRelatives}
            onChange={(event) => setIncludeRelatives(event.target.checked)}
          />
          <Typography
            component="span"
            variant="inherit"
            className={styles['people-page__relatives-label']}
          >
            Учитывать родственников и представителей
          </Typography>
        </label>
      </div>

      <ul
        className={styles['people-page__list']}
        aria-label="Карточки подопечных"
      >
        {filteredPeople.map((person) => (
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
                      {person.id}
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
      {filteredPeople.length === 0 && (
        <Typography variant="inherit" className={styles['people-page__empty']}>
          Карточки не найдены.
        </Typography>
      )}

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
              {selected.id} · {formatBirthDate(selected.birthDate)} ·{' '}
              {selected.city || 'Город не указан'}
            </Typography>
            <Typography
              variant="inherit"
              className={styles['people-page__dialog-description']}
            >
              {selected.fund}
            </Typography>
            {selected.details && (
              <Typography
                variant="inherit"
                className={styles['people-page__dialog-description']}
              >
                {getDocument(selected.details)} · Связи:{' '}
                {selected.details.relatedIds.length} · Файлы:{' '}
                {selected.details.files.length}
              </Typography>
            )}
          </div>
        )}
        <Button
          className={styles['people-page__dialog-close']}
          variant="outline"
          onClick={() => dialog.current?.close()}
        >
          Закрыть
        </Button>
      </dialog>
    </div>
  );
}
