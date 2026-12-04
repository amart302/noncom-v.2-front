import { isAxiosError } from 'axios';
import { type SubmitEvent, useEffect, useRef, useState } from 'react';

import { Button, Input, Typography } from '@/shared/ui';

import {
  type Appeal,
  type AppealInput,
  type AppealKind,
  createPersonAppeal,
  getPersonAppeals,
} from '../api/person-overview-api';
import chevronUrl from '../assets/chevron.svg';
import { displayDate } from '../model/person-date';
import styles from './person-overview-page.module.scss';

const kinds: Record<AppealKind, string> = {
  rehabilitation: 'Реабилитация',
  travel: 'Проезд',
  care_supplies: 'Средства ухода',
  other: 'Другое',
};

const completed = (appeal: Appeal) =>
  appeal.status === 'helped' || Boolean(appeal.resultAt);

export const AppealRows = ({
  items,
  onSelect,
}: {
  items: Appeal[];
  onSelect: (appeal: Appeal) => void;
}) => (
  <ul className={styles.appeals__list}>
    {items.map((appeal) => (
      <li key={appeal.id} className={styles.appeals__item}>
        <Button
          variant="ghost"
          size="none"
          className={styles.appeals__row}
          onClick={() => onSelect(appeal)}
        >
          <Typography
            component="span"
            variant="inherit"
            className={styles['appeals__row-title']}
          >
            {appeal.title}
          </Typography>
          <Typography
            component="span"
            variant="inherit"
            className={styles.appeals__meta}
          >
            {displayDate(appeal.resultAt ?? appeal.createdAt)}
            {appeal.fundName && ` · ${appeal.fundName}`}
            {completed(appeal) ? ' · Помощь оказана' : ' · Открыто'}
          </Typography>
          <img className={styles.appeals__chevron} src={chevronUrl} alt="" />
        </Button>
      </li>
    ))}
  </ul>
);

export const AppealDetails = ({
  appeal,
  onBack,
}: {
  appeal: Appeal;
  onBack?: () => void;
}) => (
  <div className={styles.drawer__body}>
    {onBack && (
      <Button
        variant="outline"
        className={styles.appeals__button}
        onClick={onBack}
      >
        <Typography
          component="span"
          variant="inherit"
          className={styles['appeals__button-label']}
        >
          К списку обращений
        </Typography>
      </Button>
    )}
    <Typography variant="inherit" className={styles.appeals__meta}>
      {appeal.number} · {completed(appeal) ? 'Помощь оказана' : 'Открыто'}
    </Typography>
    <Typography component="h3" variant="h2" className={styles.drawer__name}>
      {appeal.title}
    </Typography>
    <dl className={styles.drawer__facts}>
      {[
        ['Дата обращения', displayDate(appeal.createdAt)],
        ['Вид помощи', kinds[appeal.kind] ?? 'Не указан'],
        ['Фонд', appeal.fundName || 'Не указан'],
      ].map(([label, value]) => (
        <div key={label} className={styles.drawer__fact}>
          <Typography
            component="dt"
            variant="inherit"
            className={styles['drawer__fact-label']}
          >
            {label}
          </Typography>
          <Typography
            component="dd"
            variant="inherit"
            className={styles['drawer__fact-value']}
          >
            {value}
          </Typography>
        </div>
      ))}
    </dl>
    <section
      className={styles.drawer__history}
      aria-labelledby="appeal-description"
    >
      <Typography
        component="h4"
        id="appeal-description"
        variant="h5"
        className={styles.drawer__subtitle}
      >
        Описание
      </Typography>
      <Typography variant="inherit" className={styles.appeals__description}>
        {appeal.description || 'Описание отсутствует.'}
      </Typography>
    </section>
    {completed(appeal) && (
      <section
        className={styles.drawer__history}
        aria-labelledby="appeal-result"
      >
        <Typography
          component="h4"
          id="appeal-result"
          variant="h5"
          className={styles.drawer__subtitle}
        >
          Результат обращения
        </Typography>
        <Typography variant="inherit" className={styles.appeals__description}>
          {appeal.result || 'Помощь оказана.'}
        </Typography>
      </section>
    )}
  </div>
);

type AppealList = Awaited<ReturnType<typeof getPersonAppeals>>;

export const PersonAppeals = ({
  personId,
  organizationId,
  onSelect,
}: {
  personId: string;
  organizationId: number;
  onSelect: (appeal: Appeal) => void;
}) => {
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<AppealList>();
  const [error, setError] = useState(false);

  useEffect(() => {
    const request = new AbortController();
    void getPersonAppeals(personId, organizationId, page, request.signal).then(
      (data) => {
        if (!request.signal.aborted) setResult(data);
      },
      () => {
        if (!request.signal.aborted) setError(true);
      },
    );
    return () => request.abort();
  }, [personId, organizationId, page, attempt]);

  const turnPage = (nextPage: number) => {
    setResult(undefined);
    setPage(nextPage);
  };
  const lastPage = result
    ? Math.max(1, Math.ceil(result.total / result.pageSize))
    : 1;

  return (
    <div className={styles.drawer__body}>
      {error ? (
        <>
          <Typography
            role="alert"
            variant="inherit"
            className={styles.appeals__description}
          >
            Не удалось загрузить обращения.
          </Typography>
          <Button
            variant="outline"
            className={styles.appeals__button}
            onClick={() => {
              setError(false);
              setAttempt((current) => current + 1);
            }}
          >
            <Typography
              component="span"
              variant="inherit"
              className={styles['appeals__button-label']}
            >
              Повторить
            </Typography>
          </Button>
        </>
      ) : !result ? (
        <Typography
          role="status"
          variant="inherit"
          className={styles.appeals__description}
        >
          Загружаем обращения…
        </Typography>
      ) : (
        <>
          {result.items.length ? (
            <AppealRows items={result.items} onSelect={onSelect} />
          ) : (
            <Typography
              variant="inherit"
              className={styles.appeals__description}
            >
              На этой странице обращений нет.
            </Typography>
          )}
          {(lastPage > 1 || page > 1) && (
            <nav
              className={styles.appeals__pagination}
              aria-label="Страницы обращений"
            >
              <Button
                variant="outline"
                className={styles.appeals__button}
                disabled={page === 1}
                onClick={() => turnPage(page - 1)}
              >
                <Typography
                  component="span"
                  variant="inherit"
                  className={styles['appeals__button-label']}
                >
                  Назад
                </Typography>
              </Button>
              <Typography
                component="span"
                variant="inherit"
                className={styles.appeals__meta}
              >
                Страница {page}
              </Typography>
              <Button
                variant="outline"
                className={styles.appeals__button}
                disabled={page >= lastPage}
                onClick={() => turnPage(page + 1)}
              >
                <Typography
                  component="span"
                  variant="inherit"
                  className={styles['appeals__button-label']}
                >
                  Далее
                </Typography>
              </Button>
            </nav>
          )}
        </>
      )}
    </div>
  );
};

export const NewAppeal = ({
  personId,
  organizationId,
  onCreated,
}: {
  personId: string;
  organizationId: number;
  onCreated: () => void;
}) => {
  const request = useRef<AbortController>(null);
  const attempt = useRef<{ payload: string; key: string }>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<
    Partial<Record<'title' | 'description', string>>
  >({});

  useEffect(() => () => request.current?.abort(), []);

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (request.current) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const rawTitle = data.get('title');
    const rawDescription = data.get('description');
    const title = typeof rawTitle === 'string' ? rawTitle.trim() : '';
    const description =
      typeof rawDescription === 'string' ? rawDescription.trim() : '';
    const kind = form.elements.namedItem('kind');
    if (
      !(kind instanceof HTMLSelectElement) ||
      !Object.hasOwn(kinds, kind.value)
    )
      return;
    const payload: AppealInput = {
      title,
      description,
      kind: kind.value as AppealKind,
    };
    const nextErrors = {
      title:
        !title || [...title].length > 120
          ? 'Введите название длиной до 120 символов.'
          : undefined,
      description:
        !description || [...description].length > 3000
          ? 'Введите описание длиной до 3000 символов.'
          : undefined,
    };
    setErrors(nextErrors);
    setMessage('');
    if (nextErrors.title || nextErrors.description) {
      (
        form.elements.namedItem(
          nextErrors.title ? 'title' : 'description',
        ) as HTMLInputElement | null
      )?.focus();
      return;
    }

    const serialized = JSON.stringify(payload);
    if (attempt.current?.payload !== serialized) {
      attempt.current = { payload: serialized, key: crypto.randomUUID() };
    }
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    try {
      await createPersonAppeal(
        personId,
        organizationId,
        payload,
        attempt.current.key,
        controller.signal,
      );
      if (!controller.signal.aborted) onCreated();
    } catch (error) {
      if (controller.signal.aborted) return;
      const status = isAxiosError(error) ? error.response?.status : undefined;
      setMessage(
        status === 403
          ? 'У вас нет права добавлять обращения.'
          : status === 422
            ? 'Сервер отклонил данные обращения. Проверьте поля и повторите.'
            : 'Не удалось сохранить обращение. Попробуйте ещё раз.',
      );
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  };

  return (
    <form
      className={styles.drawer__body}
      onSubmit={(event) => void handleSubmit(event)}
      noValidate
    >
      <Input
        name="title"
        label="Название обращения"
        required
        error={errors.title}
        disabled={busy}
      />
      <div className={styles.appeals__field}>
        <Typography
          component="label"
          variant="inherit"
          className={styles['appeals__button-label']}
          htmlFor="appeal-kind"
        >
          Вид помощи
        </Typography>
        <select
          id="appeal-kind"
          name="kind"
          className={styles.appeals__select}
          defaultValue="other"
          disabled={busy}
        >
          {Object.entries(kinds).map(([value, name]) => (
            <option
              className={styles.appeals__option}
              key={value}
              value={value}
            >
              {name}
            </option>
          ))}
        </select>
      </div>
      <Input
        name="description"
        label="Описание"
        required
        error={errors.description}
        disabled={busy}
      />
      {message && (
        <Typography
          role="alert"
          variant="inherit"
          className={styles.appeals__description}
        >
          {message}
        </Typography>
      )}
      <Button type="submit" className={styles.appeals__button} disabled={busy}>
        <Typography
          component="span"
          variant="inherit"
          className={styles['appeals__button-label']}
        >
          {busy ? 'Сохраняем…' : 'Сохранить обращение'}
        </Typography>
      </Button>
    </form>
  );
};
