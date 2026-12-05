import { isAxiosError } from 'axios';
import { type SubmitEvent, useEffect, useRef, useState } from 'react';

import { Button, Input, Typography } from '@/shared/ui';

import { getPeopleRegistry, type Person } from '../api/people-api';
import {
  changePersonRelation,
  type PersonOverview,
  type Relative,
} from '../api/person-overview-api';
import { relationLabels } from '../model/person-draft';
import styles from './person-overview-page.module.scss';

const duplicateMessage =
  'Связь с этой карточкой уже существует. Обновите список связей.';

export const PersonRelationsForm = ({
  card,
  relatives,
  organizationId,
  onBusyChange,
  onSaved,
  onRefresh,
}: {
  card: PersonOverview['card'];
  relatives: Relative[];
  organizationId: number;
  onBusyChange: (busy: boolean) => void;
  onSaved: (card: PersonOverview['card'], relatives: Relative[]) => void;
  onRefresh: () => void;
}) => {
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState<
    | { status: 'loading' | 'error' }
    | { status: 'ready'; items: Person[]; more: boolean }
  >();
  const [targetId, setTargetId] = useState(
    relatives.length === 1 ? relatives[0].id : '',
  );
  const [busy, setBusy] = useState(false);
  const [conflict, setConflict] = useState(false);
  const [error, setError] = useState('');
  const [remove, setRemove] = useState(false);
  const pendingSearch = useRef<AbortController>(null);
  const pendingSave = useRef<AbortController>(null);
  useEffect(
    () => () => {
      pendingSearch.current?.abort();
      pendingSave.current?.abort();
    },
    [],
  );

  const existing = relatives.find((relative) => relative.id === targetId);
  const candidate =
    search?.status === 'ready'
      ? search.items.find((person) => person.id === targetId)
      : undefined;
  const target = existing ?? candidate;

  const selectTarget = (id: string) => {
    setTargetId(id);
    setRemove(false);
    setError('');
  };

  const findPeople = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!query.trim() || pendingSave.current || conflict) return;
    pendingSearch.current?.abort();
    const controller = new AbortController();
    pendingSearch.current = controller;
    if (!existing) selectTarget('');
    setSearch({ status: 'loading' });
    try {
      const result = await getPeopleRegistry(
        organizationId,
        1,
        {
          query: query.trim(),
          city: '',
          birthDate: '',
          cardType: '',
          requests: '',
          includeRelatives: false,
        },
        controller.signal,
      );
      if (!controller.signal.aborted) {
        setSearch({
          status: 'ready',
          items: result.items.filter(
            (person) =>
              person.id !== card.id &&
              !relatives.some(({ id }) => id === person.id),
          ),
          more: result.total > result.pageSize,
        });
      }
    } catch {
      if (!controller.signal.aborted) setSearch({ status: 'error' });
    }
  };

  const save = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!target || pendingSave.current || conflict) return;
    const values = new FormData(event.currentTarget);
    const relation = values.get('relation');
    const reverse = values.get('reverse');
    if (
      !remove &&
      (!values.has('verified') ||
        typeof relation !== 'string' ||
        typeof reverse !== 'string' ||
        !Object.hasOwn(relationLabels, relation) ||
        !Object.hasOwn(relationLabels, reverse))
    )
      return;

    const input = {
      relation: typeof relation === 'string' ? relation : '',
      reverse: typeof reverse === 'string' ? reverse : '',
    };

    const controller = new AbortController();
    pendingSave.current = controller;
    setBusy(true);
    onBusyChange(true);
    setError('');

    const updated = { id: target.id, name: target.name, ...input };
    try {
      const saved = await changePersonRelation(
        card,
        organizationId,
        target.id,
        remove
          ? { kind: 'remove' }
          : { kind: existing ? 'edit' : 'add', input },
        controller.signal,
      );
      if (controller.signal.aborted) return;
      const next = remove
        ? relatives.filter(({ id }) => id !== target.id)
        : existing
          ? relatives.map((relative) =>
              relative.id === target.id ? updated : relative,
            )
          : [...relatives, updated];
      onSaved(
        saved,
        next.toSorted((a, b) => a.name.localeCompare(b.name, 'ru')),
      );
    } catch (reason) {
      if (controller.signal.aborted) return;
      const status = isAxiosError(reason) ? reason.response?.status : undefined;
      setConflict(status === 412 || status === 409 || status === 404);
      setError(
        status === 412 || status === 404
          ? 'Карточку или связь изменили. Обновите список связей.'
          : status === 409
            ? duplicateMessage
            : status === 403
              ? 'У вас нет права изменять семейные связи.'
              : 'Не удалось сохранить изменение. Попробуйте ещё раз.',
      );
    } finally {
      pendingSave.current = null;
      if (!controller.signal.aborted) {
        setBusy(false);
        onBusyChange(false);
      }
    }
  };

  return (
    <div className={styles.drawer__body}>
      <Typography variant="inherit" className={styles.appeals__description}>
        Изменение отразится в обеих карточках и сохранится в истории.
      </Typography>
      <label className={styles.appeals__field}>
        <Typography
          component="span"
          variant="inherit"
          className={styles['appeals__button-label']}
        >
          Подтверждённая связь
        </Typography>
        <select
          className={styles.appeals__select}
          value={existing?.id ?? ''}
          disabled={busy || conflict}
          onChange={(event) => selectTarget(event.target.value)}
        >
          <option value="">Выберите связь</option>
          {relatives.map((relative) => (
            <option key={relative.id} value={relative.id}>
              {relative.name}
            </option>
          ))}
        </select>
      </label>
      <form
        className={styles.appeals__field}
        onSubmit={(event) => void findPeople(event)}
      >
        <Input
          label="Найти карточку для новой связи"
          type="search"
          placeholder="ФИО или номер карточки"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          disabled={busy || conflict}
          required
        />
        <Button
          type="submit"
          variant="outline"
          className={styles.appeals__button}
          disabled={!query.trim() || busy || conflict}
        >
          <Typography
            component="span"
            variant="inherit"
            className={styles['appeals__button-label']}
          >
            Найти
          </Typography>
        </Button>
        {search?.status === 'loading' && (
          <Typography
            variant="inherit"
            role="status"
            className={styles.appeals__description}
          >
            Ищем карточки…
          </Typography>
        )}
        {search?.status === 'error' && (
          <Typography
            variant="inherit"
            role="alert"
            className={styles.appeals__description}
          >
            Не удалось выполнить поиск. Попробуйте ещё раз.
          </Typography>
        )}
        {search?.status === 'ready' && (
          <>
            {search.items.length > 0 ? (
              <label className={styles.appeals__field}>
                <Typography
                  component="span"
                  variant="inherit"
                  className={styles['appeals__button-label']}
                >
                  Карточка для новой связи
                </Typography>
                <select
                  className={styles.appeals__select}
                  value={candidate?.id ?? ''}
                  disabled={busy || conflict}
                  onChange={(event) => selectTarget(event.target.value)}
                >
                  <option value="">Выберите карточку</option>
                  {search.items.map((person) => (
                    <option key={person.id} value={person.id}>
                      {person.name} · {person.number}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <Typography
                variant="inherit"
                role="status"
                className={styles.appeals__description}
              >
                Подходящих карточек нет.
              </Typography>
            )}
            {search.more && (
              <Typography
                variant="inherit"
                className={styles.appeals__description}
              >
                Уточните запрос, если нужной карточки нет в списке.
              </Typography>
            )}
          </>
        )}
      </form>
      {target && (
        <form
          key={target.id}
          className={styles.appeals__field}
          onSubmit={(event) => void save(event)}
        >
          <Typography
            component="h3"
            variant="h3"
            className={styles.drawer__subtitle}
          >
            {target.name}
          </Typography>
          {remove ? (
            <Typography
              variant="inherit"
              className={styles.appeals__description}
            >
              Удалить связь из обеих карточек?
            </Typography>
          ) : (
            [
              {
                name: 'relation',
                label: 'Кем приходится подопечному',
                value: existing?.relation,
              },
              {
                name: 'reverse',
                label: 'Обратная связь в карточке родственника',
                value: existing?.reverse,
              },
            ].map(({ name, label, value }) => (
              <label className={styles.appeals__field} key={name}>
                <Typography
                  component="span"
                  variant="inherit"
                  className={styles['appeals__button-label']}
                >
                  {label}
                </Typography>
                <select
                  name={name}
                  className={styles.appeals__select}
                  defaultValue={value ?? ''}
                  disabled={busy || conflict}
                  required
                >
                  <option value="">Выберите вид связи</option>
                  {Object.entries(relationLabels).map(([code, title]) => (
                    <option key={code} value={code}>
                      {title}
                    </option>
                  ))}
                </select>
              </label>
            ))
          )}
          {!remove && (
            <Input
              type="checkbox"
              name="verified"
              label="Подтверждаю, что семейная связь проверена"
              required
              disabled={busy || conflict}
            />
          )}
          <div className={styles.appeals__pagination}>
            <Button type="submit" variant="default" disabled={busy || conflict}>
              <Typography
                component="span"
                variant="inherit"
                className={styles['appeals__button-label']}
              >
                {busy
                  ? 'Сохраняем…'
                  : remove
                    ? 'Удалить связь'
                    : 'Сохранить связь'}
              </Typography>
            </Button>
            {existing && (
              <Button
                type="button"
                variant="outline"
                disabled={busy || conflict}
                onClick={() => {
                  setRemove(!remove);
                  setError('');
                }}
              >
                <Typography
                  component="span"
                  variant="inherit"
                  className={styles['appeals__button-label']}
                >
                  {remove ? 'Отмена' : 'Убрать связь'}
                </Typography>
              </Button>
            )}
          </div>
          {error && (
            <Typography
              variant="inherit"
              role="alert"
              className={styles.appeals__description}
            >
              {error}
            </Typography>
          )}
          {conflict && (
            <Button
              type="button"
              variant="outline"
              className={styles.appeals__button}
              onClick={onRefresh}
            >
              <Typography
                component="span"
                variant="inherit"
                className={styles['appeals__button-label']}
              >
                Обновить карточку
              </Typography>
            </Button>
          )}
        </form>
      )}
    </div>
  );
};
