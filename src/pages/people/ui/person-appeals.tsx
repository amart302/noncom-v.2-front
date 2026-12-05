import { isAxiosError } from 'axios';
import { type SubmitEvent, useEffect, useRef, useState } from 'react';

import { Button, Input, Typography } from '@/shared/ui';

import {
  type Appeal,
  type AppealFundraiser,
  type AppealInput,
  type AppealKind,
  createPersonAppeal,
  getPersonAppeal,
  getPersonAppeals,
  getWorkPlan,
  type PersonOverview,
  updatePersonAppeal,
  type WorkPlan,
} from '../api/person-overview-api';
import chevronUrl from '../assets/chevron.svg';
import { displayDate } from '../model/person-date';
import { AppealFundraisers } from './person-appeal-fundraiser';
import styles from './person-overview-page.module.scss';

const kinds: Record<AppealKind, string> = {
  rehabilitation: 'Реабилитация',
  travel: 'Проезд',
  care_supplies: 'Средства ухода',
  other: 'Другое',
};

const completed = (appeal: Appeal) =>
  appeal.status === 'helped' || Boolean(appeal.resultAt);

const appealStatus = (appeal: Appeal) =>
  completed(appeal) ? 'Помощь оказана' : 'Новое обращение';

export const AppealRows = ({
  items,
  onSelect,
  showDetails = false,
}: {
  items: Appeal[];
  onSelect: (appeal: Appeal) => void;
  showDetails?: boolean;
}) => (
  <ul className={styles.appeals__list}>
    {items.map((appeal) => (
      <li key={appeal.id} className={styles.appeals__item}>
        <Button
          variant="ghost"
          size="none"
          className={showDetails ? styles.appeals__entry : styles.appeals__row}
          onClick={() => onSelect(appeal)}
        >
          {showDetails && (
            <span className={styles['appeals__entry-date']}>
              <Typography
                component="span"
                variant="inherit"
                className={styles.appeals__meta}
              >
                {displayDate(appeal.resultAt ?? appeal.createdAt)}
              </Typography>
              <Typography
                component="span"
                variant="inherit"
                className={styles.appeals__meta}
              >
                {appeal.number}
              </Typography>
            </span>
          )}
          <span className={styles['appeals__entry-copy']}>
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
              {!showDetails && displayDate(appeal.resultAt ?? appeal.createdAt)}
              {!showDetails && appeal.fundName && ' · '}
              {appeal.fundName}
              {!showDetails &&
                ` · ${completed(appeal) ? 'Помощь оказана' : 'Открыто'}`}
            </Typography>
            {showDetails && appeal.result && (
              <Typography
                component="span"
                variant="inherit"
                className={styles.appeals__meta}
              >
                {appeal.result}
              </Typography>
            )}
          </span>
          {showDetails && (
            <Typography
              component="span"
              variant="inherit"
              className={`${styles.appeals__status} ${completed(appeal) ? styles['appeals__status--helped'] : ''}`}
            >
              {appealStatus(appeal)}
            </Typography>
          )}
          <img className={styles.appeals__chevron} src={chevronUrl} alt="" />
        </Button>
      </li>
    ))}
  </ul>
);

const AppealNextStep = ({
  personId,
  appealId,
  organizationId,
  onPlan,
}: {
  personId: string;
  appealId: string;
  organizationId: number;
  onPlan: (plan: WorkPlan) => void;
}) => {
  const [plan, setPlan] = useState<WorkPlan | 'error'>();
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    void getWorkPlan(
      personId,
      appealId,
      organizationId,
      controller.signal,
    ).then(
      (value) => {
        if (!controller.signal.aborted) setPlan(value);
      },
      () => {
        if (!controller.signal.aborted) setPlan('error');
      },
    );
    return () => controller.abort();
  }, [personId, appealId, organizationId, attempt]);

  return (
    <section
      className={styles.appeals__summary}
      aria-labelledby="appeal-next-step"
    >
      <div className={styles['overview__section-heading']}>
        <Typography
          id="appeal-next-step"
          component="h3"
          variant="h5"
          className={styles.drawer__subtitle}
        >
          Следующий шаг
        </Typography>
        {plan && plan !== 'error' && (
          <Button
            variant="ghost"
            size="none"
            className={styles.appeals__link}
            onClick={() => onPlan(plan)}
          >
            <Typography component="span" variant="inherit">
              Настроить работу
            </Typography>
            <img className={styles.appeals__chevron} src={chevronUrl} alt="" />
          </Button>
        )}
      </div>
      {plan === 'error' ? (
        <div className={styles.appeals__field}>
          <Typography
            role="alert"
            variant="inherit"
            className={styles.appeals__description}
          >
            Не удалось загрузить план работы.
          </Typography>
          <Button
            variant="outline"
            className={styles.appeals__button}
            onClick={() => {
              setPlan(undefined);
              setAttempt((value) => value + 1);
            }}
          >
            <Typography component="span" variant="inherit">
              Повторить
            </Typography>
          </Button>
        </div>
      ) : (
        <>
          <Typography
            variant="inherit"
            className={styles['appeals__row-title']}
          >
            {plan
              ? plan.nextStep || 'Назначить ответственного'
              : 'Загружаем план работы…'}
          </Typography>
          {plan && (
            <Typography variant="inherit" className={styles.appeals__meta}>
              {plan.assignee
                ? `Ответственный · ${plan.assignee}`
                : 'Укажите ответственного сотрудника и ближайшее действие.'}
              {plan.due && ` · до ${displayDate(plan.due)}`}
            </Typography>
          )}
        </>
      )}
    </section>
  );
};

export const AppealDetails = ({
  appeal,
  personName,
  personId,
  organizationId,
  createdFundraiser,
  onBack,
  backLabel = 'К списку обращений',
  onOpenFundraiser,
  onEdit,
  onFundraiser,
  onPlan,
  onReport,
}: {
  appeal: Appeal;
  personName: string;
  personId: string;
  organizationId: number;
  createdFundraiser?: AppealFundraiser;
  onBack?: () => void;
  backLabel?: string;
  onOpenFundraiser: (fundraiser: AppealFundraiser) => void;
  onEdit: () => void;
  onFundraiser: () => void;
  onPlan: (plan: WorkPlan) => void;
  onReport: () => void;
}) => (
  <div className={styles.drawer__body}>
    {completed(appeal) ? (
      <section
        className={styles.appeals__summary}
        aria-labelledby="appeal-result"
      >
        <div className={styles['overview__section-heading']}>
          <Typography
            component="h3"
            id="appeal-result"
            variant="h5"
            className={styles.drawer__subtitle}
          >
            Результат обращения
          </Typography>
          <Button
            variant="ghost"
            size="none"
            className={styles.appeals__link}
            onClick={onReport}
          >
            <Typography component="span" variant="inherit">
              Подготовить отчёт
            </Typography>
            <img className={styles.appeals__chevron} src={chevronUrl} alt="" />
          </Button>
        </div>
        <Typography variant="inherit" className={styles['appeals__row-title']}>
          Помощь оказана
        </Typography>
        <Typography variant="inherit" className={styles.appeals__description}>
          {appeal.result || 'Результат сохранён в обращении.'}
        </Typography>
      </section>
    ) : (
      <AppealNextStep
        key={appeal.id}
        personId={personId}
        organizationId={organizationId}
        appealId={appeal.id}
        onPlan={onPlan}
      />
    )}
    <div className={styles['overview__section-heading']}>
      <Typography variant="inherit" className={styles.appeals__meta}>
        {appeal.number}
      </Typography>
      <Typography
        component="span"
        variant="inherit"
        className={`${styles.appeals__status} ${completed(appeal) ? styles['appeals__status--helped'] : ''}`}
      >
        {appealStatus(appeal)}
      </Typography>
    </div>
    <Typography component="h3" variant="h2" className={styles.drawer__name}>
      {appeal.title}
    </Typography>
    <dl className={styles.drawer__facts}>
      {[
        ['Фонд, принявший обращение', appeal.fundName || 'Не указан'],
        ['Дата обращения', displayDate(appeal.createdAt)],
        ['Вид помощи', kinds[appeal.kind] ?? 'Не указан'],
        ['Подопечный', personName],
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
    <div className={styles.appeals__pagination}>
      <Button className={styles.appeals__submit} onClick={onFundraiser}>
        <Typography component="span" variant="inherit">
          Создать сбор
        </Typography>
      </Button>
      <Button
        variant="outline"
        disabled={!Number.isSafeInteger(appeal.version) || appeal.version < 1}
        onClick={onEdit}
      >
        <Typography component="span" variant="inherit">
          Изменить обращение
        </Typography>
      </Button>
    </div>
    <section
      className={styles.drawer__history}
      aria-labelledby="appeal-description"
    >
      <Typography
        component="h3"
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
    <AppealFundraisers
      personId={personId}
      appealId={appeal.id}
      organizationId={organizationId}
      created={createdFundraiser}
      onOpen={onOpenFundraiser}
    />
    {onBack && (
      <Button
        variant="outline"
        className={styles.appeals__button}
        onClick={onBack}
      >
        <Typography component="span" variant="inherit">
          {backLabel}
        </Typography>
      </Button>
    )}
  </div>
);

type AppealList = Awaited<ReturnType<typeof getPersonAppeals>>;

export const PersonAppeals = ({
  personId,
  organizationId,
  onSelect,
  revision,
}: {
  personId: string;
  organizationId: number;
  onSelect: (appeal: Appeal) => void;
  revision: number;
}) => {
  const [fundId, setFundId] = useState<number>();
  const [funds, setFunds] = useState<Map<number, string>>();
  const [fundError, setFundError] = useState(false);
  const [fundAttempt, setFundAttempt] = useState(0);

  useEffect(() => {
    const request = new AbortController();
    const loadFunds = async () => {
      const byId = new Map<number, string>();
      const first = await getPersonAppeals(
        personId,
        organizationId,
        1,
        request.signal,
      );
      const addFunds = ({ items }: AppealList) => {
        for (const appeal of items) {
          if (appeal.fundId > 0)
            byId.set(
              appeal.fundId,
              appeal.fundName || `Фонд №${appeal.fundId}`,
            );
        }
      };
      addFunds(first);
      const last = Math.ceil(first.total / first.pageSize);
      for (let page = 2; page <= last; page += 1) {
        addFunds(
          await getPersonAppeals(
            personId,
            organizationId,
            page,
            request.signal,
          ),
        );
      }
      if (!request.signal.aborted) setFunds(byId);
    };
    void loadFunds().catch(() => {
      if (!request.signal.aborted) setFundError(true);
    });
    return () => request.abort();
  }, [personId, organizationId, fundAttempt, revision]);

  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<AppealList>();
  const [error, setError] = useState(false);

  useEffect(() => {
    const request = new AbortController();
    void getPersonAppeals(
      personId,
      organizationId,
      page,
      request.signal,
      fundId,
    ).then(
      (data) => {
        if (!request.signal.aborted) setResult(data);
      },
      () => {
        if (!request.signal.aborted) setError(true);
      },
    );
    return () => request.abort();
  }, [personId, organizationId, page, attempt, fundId, revision]);

  const turnPage = (nextPage: number) => {
    setResult(undefined);
    setPage(nextPage);
  };
  const lastPage = result
    ? Math.max(1, Math.ceil(result.total / result.pageSize))
    : 1;

  return (
    <section
      className={styles.appeals__panel}
      aria-labelledby="person-appeals-title"
    >
      <div className={styles['overview__section-heading']}>
        <Typography
          component="h2"
          variant="h2"
          id="person-appeals-title"
          className={styles.family__title}
        >
          Обращения и результаты помощи
        </Typography>
        <select
          aria-label="Фонд"
          className={`${styles.appeals__select} ${styles.appeals__filter}`}
          value={fundId ?? ''}
          disabled={!funds?.size}
          onChange={(event) => {
            setFundId(
              event.target.value ? Number(event.target.value) : undefined,
            );
            setResult(undefined);
            setError(false);
            setPage(1);
          }}
        >
          <option value="">Все фонды</option>
          {Array.from(funds ?? [])
            .sort((a, b) => a[1].localeCompare(b[1], 'ru'))
            .map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
        </select>
      </div>
      {fundError && (
        <div className={styles.appeals__pagination}>
          <Typography
            role="status"
            variant="inherit"
            className={styles.appeals__description}
          >
            Не удалось загрузить список фондов.
          </Typography>
          <Button
            variant="outline"
            onClick={() => {
              setFundError(false);
              setFundAttempt((count) => count + 1);
            }}
          >
            <Typography
              component="span"
              variant="inherit"
              className={styles['appeals__button-label']}
            >
              Повторить загрузку фондов
            </Typography>
          </Button>
        </div>
      )}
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
            <AppealRows items={result.items} onSelect={onSelect} showDetails />
          ) : (
            <Typography
              variant="inherit"
              className={styles.appeals__description}
            >
              {fundId
                ? 'У этого фонда пока нет обращений.'
                : 'Обращений пока нет.'}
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
    </section>
  );
};

export const PersonAppealForm = ({
  card,
  appeal,
  organizationId,
  onSaved,
  onBack,
  onBusyChange,
}: {
  card: PersonOverview['card'];
  appeal?: Appeal;
  organizationId: number;
  onSaved: (appeal: Appeal) => void;
  onBack?: () => void;
  onBusyChange: (busy: boolean) => void;
}) => {
  const request = useRef<AbortController>(null);
  const attempt = useRef<{ payload: string; key: string }>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [editing, setEditing] = useState(appeal);
  const [conflict, setConflict] = useState(false);
  const [errors, setErrors] = useState<
    Partial<Record<'title' | 'description', string>>
  >({});

  useEffect(() => () => request.current?.abort(), []);

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (request.current || conflict) return;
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
    onBusyChange(true);
    try {
      const saved = editing
        ? await updatePersonAppeal(
            card.id,
            editing,
            organizationId,
            payload,
            controller.signal,
          )
        : await createPersonAppeal(
            card.id,
            organizationId,
            payload,
            attempt.current.key,
            controller.signal,
          );
      if (!controller.signal.aborted) onSaved(saved);
    } catch (error) {
      if (controller.signal.aborted) return;
      const status = isAxiosError(error) ? error.response?.status : undefined;
      setConflict(status === 412);
      setMessage(
        status === 412
          ? 'Обращение уже изменили. Загрузите актуальную версию.'
          : status === 403
            ? 'У вас нет права сохранять это обращение.'
            : status === 422
              ? 'Сервер отклонил данные обращения. Проверьте поля и повторите.'
              : 'Не удалось сохранить обращение. Попробуйте ещё раз.',
      );
    } finally {
      request.current = null;
      if (!controller.signal.aborted) {
        setBusy(false);
        onBusyChange(false);
      }
    }
  };

  const refresh = async () => {
    if (!editing || request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    onBusyChange(true);
    try {
      const fresh = await getPersonAppeal(
        card.id,
        editing.id,
        organizationId,
        controller.signal,
      );
      if (!controller.signal.aborted) {
        setEditing(fresh);
        setErrors({});
        setMessage('');
        setConflict(false);
      }
    } catch {
      if (!controller.signal.aborted)
        setMessage('Не удалось загрузить актуальное обращение.');
    } finally {
      request.current = null;
      if (!controller.signal.aborted) {
        setBusy(false);
        onBusyChange(false);
      }
    }
  };

  return (
    <form
      key={editing?.version}
      className={styles.drawer__body}
      onSubmit={(event) => void handleSubmit(event)}
      noValidate
    >
      <div className={styles.appeals__summary}>
        <Typography
          component="h3"
          variant="h5"
          className={styles['appeals__row-title']}
        >
          {card.profile.name}
        </Typography>
        <Typography variant="inherit" className={styles.appeals__meta}>
          {card.number}
        </Typography>
      </div>
      <Input
        name="title"
        label="Тема обращения"
        placeholder="Например, помощь с проездом"
        defaultValue={editing?.title}
        maxLength={120}
        required
        error={errors.title}
        disabled={busy || conflict}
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
          defaultValue={editing?.kind ?? 'rehabilitation'}
          disabled={busy || conflict}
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
        as="textarea"
        name="description"
        label="Описание обращения"
        placeholder="Какая помощь требуется и что уже известно"
        defaultValue={editing?.description}
        rows={5}
        maxLength={3000}
        required
        error={errors.description}
        disabled={busy || conflict}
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
      {conflict && (
        <Button
          variant="outline"
          className={styles.appeals__button}
          onClick={() => void refresh()}
          disabled={busy}
        >
          <Typography component="span" variant="inherit">
            Загрузить актуальную версию
          </Typography>
        </Button>
      )}
      <Button
        type="submit"
        className={styles.appeals__submit}
        disabled={busy || conflict}
      >
        <Typography
          component="span"
          variant="inherit"
          className={styles['appeals__button-label']}
        >
          {busy
            ? 'Сохраняем…'
            : editing
              ? 'Сохранить изменения'
              : 'Добавить обращение'}
        </Typography>
      </Button>
      {onBack && (
        <Button
          variant="outline"
          className={styles.appeals__button}
          onClick={onBack}
          disabled={busy}
        >
          <Typography component="span" variant="inherit">
            К обращению
          </Typography>
        </Button>
      )}
    </form>
  );
};
