import { isAxiosError } from 'axios';
import { type SubmitEvent, useEffect, useRef, useState } from 'react';

import { Button, Input, Typography } from '@/shared/ui';

import {
  addConversation,
  type ConversationInput,
  getConversations,
  saveWorkPlan,
  type WorkPlan,
} from '../api/person-overview-api';
import chevronUrl from '../assets/chevron.svg';
import styles from './person-overview-page.module.scss';

const kinds: Record<ConversationInput['kind'], string> = {
  call: 'Звонок',
  meeting: 'Встреча',
  message: 'Сообщение',
  note: 'Договорённость',
};
const dateTime = new Intl.DateTimeFormat('ru-RU', {
  dateStyle: 'short',
  timeStyle: 'short',
});
const read = (data: FormData, key: string) => {
  const value = data.get(key);
  return typeof value === 'string' ? value.trim() : '';
};

export const PersonConversations = ({
  personId,
  organizationId,
}: {
  personId: string;
  organizationId: number;
}) => {
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<
    Awaited<ReturnType<typeof getConversations>> | 'error'
  >();
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const request = useRef<AbortController>(null);
  const attempt = useRef<{ payload: string; key: string }>(null);
  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    const controller = new AbortController();
    void getConversations(
      personId,
      organizationId,
      page,
      controller.signal,
    ).then(
      (data) => {
        if (!controller.signal.aborted) setResult(data);
      },
      () => {
        if (!controller.signal.aborted) setResult('error');
      },
    );
    return () => controller.abort();
  }, [personId, organizationId, page, revision]);

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (request.current) return;
    const data = new FormData(event.currentTarget);
    const kind = read(data, 'kind');
    const value = read(data, 'text');
    if (!value || !Object.hasOwn(kinds, kind)) {
      setError('Введите текст записи.');
      return;
    }
    const input = { kind: kind as ConversationInput['kind'], text: value };
    const payload = JSON.stringify(input);
    if (attempt.current?.payload !== payload)
      attempt.current = { payload, key: crypto.randomUUID() };
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    setError('');
    try {
      await addConversation(
        personId,
        organizationId,
        input,
        attempt.current.key,
        controller.signal,
      );
      if (controller.signal.aborted) return;
      attempt.current = null;
      setEditing(false);
      setPage(1);
      setRevision((current) => current + 1);
    } catch {
      if (!controller.signal.aborted)
        setError('Не удалось добавить запись. Попробуйте ещё раз.');
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  };

  const turnPage = (nextPage: number) => {
    setResult(undefined);
    setPage(nextPage);
  };

  return (
    <details className={styles.conversation}>
      <summary className={styles.conversation__trigger}>
        <Typography
          component="span"
          variant="inherit"
          className={styles.conversation__label}
        >
          Общение и договорённости
          {result && result !== 'error' ? ` · ${result.total}` : ''}
        </Typography>
        <img className={styles.conversation__icon} src={chevronUrl} alt="" />
      </summary>
      <div className={styles.conversation__body}>
        <Typography variant="inherit" className={styles.appeals__meta}>
          Записи вашего фонда
        </Typography>
        {!editing && (
          <Button
            variant="outline"
            className={styles.appeals__button}
            onClick={() => setEditing(true)}
          >
            <Typography
              component="span"
              variant="inherit"
              className={styles['appeals__button-label']}
            >
              Добавить запись
            </Typography>
          </Button>
        )}
        {editing && (
          <form
            className={styles.conversation__form}
            onSubmit={(event) => void submit(event)}
          >
            <div className={styles.appeals__field}>
              <Typography
                component="label"
                variant="inherit"
                htmlFor="conversation-kind"
                className={styles['appeals__button-label']}
              >
                Тип записи
              </Typography>
              <select
                id="conversation-kind"
                className={styles.appeals__select}
                name="kind"
                defaultValue="note"
                disabled={busy}
              >
                {Object.entries(kinds).map(([kind, label]) => (
                  <option
                    className={styles.appeals__option}
                    value={kind}
                    key={kind}
                  >
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <Input
              as="textarea"
              name="text"
              label="Что обсудили или о чём договорились"
              maxLength={2000}
              rows={3}
              required
              disabled={busy}
            />
            {error && (
              <Typography
                role="alert"
                variant="inherit"
                className={styles.appeals__description}
              >
                {error}
              </Typography>
            )}
            <div className={styles.conversation__actions}>
              <Button
                type="submit"
                className={styles.appeals__button}
                disabled={busy}
              >
                <Typography
                  component="span"
                  variant="inherit"
                  className={styles['appeals__button-label']}
                >
                  {busy ? 'Сохраняем…' : 'Сохранить запись'}
                </Typography>
              </Button>
              <Button
                variant="ghost"
                className={styles.appeals__button}
                disabled={busy}
                onClick={() => {
                  setEditing(false);
                  setError('');
                }}
              >
                <Typography
                  component="span"
                  variant="inherit"
                  className={styles['appeals__button-label']}
                >
                  Отмена
                </Typography>
              </Button>
            </div>
          </form>
        )}
        {result === 'error' ? (
          <>
            <Typography
              role="alert"
              variant="inherit"
              className={styles.appeals__description}
            >
              Не удалось загрузить журнал.
            </Typography>
            <Button
              variant="outline"
              className={styles.appeals__button}
              onClick={() => {
                setResult(undefined);
                setRevision((current) => current + 1);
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
            Загружаем журнал…
          </Typography>
        ) : result.items.length === 0 ? (
          <Typography variant="inherit" className={styles.appeals__description}>
            Записей пока нет.
          </Typography>
        ) : (
          <ul className={styles.audit__list}>
            {result.items.map((entry) => (
              <li key={entry.id} className={styles.audit__item}>
                <Typography variant="inherit" className={styles.audit__action}>
                  {kinds[entry.kind]}
                </Typography>
                <Typography
                  variant="inherit"
                  className={styles.conversation__entry}
                >
                  {entry.text}
                </Typography>
                <Typography variant="inherit" className={styles.appeals__meta}>
                  {dateTime.format(new Date(entry.createdAt))} ·{' '}
                  {entry.authorName}
                </Typography>
              </li>
            ))}
          </ul>
        )}
        {result &&
          result !== 'error' &&
          (page > 1 || page * result.pageSize < result.total) && (
            <nav
              className={styles.appeals__pagination}
              aria-label="Страницы журнала общения"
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
              <Button
                variant="outline"
                className={styles.appeals__button}
                disabled={page * result.pageSize >= result.total}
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
      </div>
    </details>
  );
};

export const PersonWorkPlanForm = ({
  personId,
  appealId,
  organizationId,
  plan,
  onSaved,
  onRefresh,
  onBack,
  onBusyChange,
}: {
  personId: string;
  appealId: string;
  organizationId: number;
  plan: WorkPlan;
  onSaved: (plan: WorkPlan) => void;
  onRefresh: () => void;
  onBack?: () => void;
  onBusyChange: (busy: boolean) => void;
}) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [conflict, setConflict] = useState(false);
  const request = useRef<AbortController>(null);
  const attempt = useRef<{ payload: string; key: string }>(null);
  useEffect(() => () => request.current?.abort(), []);

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (request.current || conflict) return;
    const data = new FormData(event.currentTarget);
    const input: WorkPlan = {
      assignee: read(data, 'assignee'),
      nextStep: read(data, 'nextStep'),
      due: read(data, 'due'),
      version: plan.version,
    };
    if (!input.assignee || !input.nextStep) {
      setError('Укажите ответственного и следующий шаг.');
      return;
    }
    const payload = JSON.stringify(input);
    if (attempt.current?.payload !== payload)
      attempt.current = { payload, key: crypto.randomUUID() };
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    onBusyChange(true);
    setError('');
    try {
      const saved = await saveWorkPlan(
        personId,
        appealId,
        organizationId,
        input,
        attempt.current.key,
        controller.signal,
      );
      if (!controller.signal.aborted) onSaved(saved);
    } catch (reason) {
      if (controller.signal.aborted) return;
      const stale = isAxiosError(reason) && reason.response?.status === 412;
      setConflict(stale);
      setError(
        stale
          ? 'Работу по обращению уже изменили. Загрузите текущий план.'
          : 'Не удалось сохранить план. Попробуйте ещё раз.',
      );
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
      className={styles.drawer__body}
      onSubmit={(event) => void submit(event)}
    >
      <Input
        name="assignee"
        label="Ответственный сотрудник"
        maxLength={180}
        defaultValue={plan.assignee}
        required
        disabled={busy || conflict}
      />
      <Input
        as="textarea"
        name="nextStep"
        label="Следующее действие"
        rows={3}
        maxLength={500}
        defaultValue={plan.nextStep}
        required
        disabled={busy || conflict}
      />
      <Input
        name="due"
        type="date"
        label="Срок"
        min="1900-01-01"
        max="9999-12-31"
        defaultValue={plan.due}
        disabled={busy || conflict}
      />
      {error && (
        <Typography
          role="alert"
          variant="inherit"
          className={styles.appeals__description}
        >
          {error}
        </Typography>
      )}
      <Button
        type={conflict ? 'button' : 'submit'}
        className={styles.appeals__button}
        disabled={busy}
        onClick={conflict ? onRefresh : undefined}
      >
        <Typography
          component="span"
          variant="inherit"
          className={styles['appeals__button-label']}
        >
          {busy
            ? 'Сохраняем…'
            : conflict
              ? 'Загрузить текущий план'
              : 'Сохранить план'}
        </Typography>
      </Button>
      {onBack && (
        <Button
          variant="outline"
          className={styles.appeals__button}
          disabled={busy}
          onClick={onBack}
        >
          <Typography component="span" variant="inherit">
            К обращению
          </Typography>
        </Button>
      )}
    </form>
  );
};
