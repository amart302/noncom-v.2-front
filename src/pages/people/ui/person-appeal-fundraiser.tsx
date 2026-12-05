import { isAxiosError } from 'axios';
import { type SubmitEvent, useEffect, useRef, useState } from 'react';

import { Button, Input, Typography } from '@/shared/ui';

import {
  type Appeal,
  type AppealFundraiser,
  createAppealFundraiser,
  getAppealFundraisers,
  getPersonOverview,
  type PersonOverview,
} from '../api/person-overview-api';
import chevronUrl from '../assets/chevron.svg';
import { displayDate } from '../model/person-date';
import { formatFundraiserAmount } from '../model/person-fundraiser';
import styles from './person-overview-page.module.scss';

export const AppealFundraisers = ({
  personId,
  appealId,
  organizationId,
  created,
  onOpen,
}: {
  personId: string;
  appealId: string;
  organizationId: number;
  created?: AppealFundraiser;
  onOpen: (fundraiser: AppealFundraiser) => void;
}) => {
  const [state, setState] = useState<AppealFundraiser[] | 'error'>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    void getAppealFundraisers(
      personId,
      appealId,
      organizationId,
      controller.signal,
    ).then(
      (items) => {
        if (!controller.signal.aborted) setState(items);
      },
      () => {
        if (!controller.signal.aborted) setState('error');
      },
    );
    return () => controller.abort();
  }, [personId, appealId, organizationId, attempt]);

  const items = Array.isArray(state) ? state : [];
  const visible =
    created && !items.some(({ id }) => id === created.id)
      ? [created, ...items]
      : items;

  return (
    <section
      className={styles.drawer__history}
      aria-labelledby="appeal-fundraisers-title"
    >
      <Typography
        component="h3"
        variant="h5"
        id="appeal-fundraisers-title"
        className={styles.drawer__subtitle}
      >
        Сборы по этому обращению
      </Typography>
      {visible.length > 0 && (
        <ul className={styles.appeals__list}>
          {visible.map((item) => (
            <li className={styles.appeals__item} key={item.id}>
              <Button
                variant="ghost"
                size="none"
                className={styles.appeals__row}
                onClick={() => onOpen(item)}
              >
                <span className={styles['appeals__entry-copy']}>
                  <Typography
                    component="span"
                    variant="inherit"
                    className={styles['appeals__row-title']}
                  >
                    {item.purpose}
                  </Typography>
                  <Typography
                    component="span"
                    variant="inherit"
                    className={styles.appeals__meta}
                  >
                    {item.number} · {formatFundraiserAmount(item.amountRub)}
                    {item.status === 'draft' && ' · Черновик'}
                  </Typography>
                </span>
                <img
                  className={styles.appeals__chevron}
                  src={chevronUrl}
                  alt=""
                />
              </Button>
            </li>
          ))}
        </ul>
      )}
      {!state && (
        <Typography
          role="status"
          variant="inherit"
          className={styles.appeals__description}
        >
          Загружаем сборы…
        </Typography>
      )}
      {Array.isArray(state) && !visible.length && (
        <Typography variant="inherit" className={styles.appeals__description}>
          По этому обращению сборов пока нет.
        </Typography>
      )}
      {state === 'error' && (
        <div className={styles.appeals__field}>
          <Typography
            role="alert"
            variant="inherit"
            className={styles.appeals__description}
          >
            Не удалось загрузить сборы.
          </Typography>
          <Button
            variant="outline"
            className={styles.appeals__button}
            onClick={() => {
              setState(undefined);
              setAttempt((value) => value + 1);
            }}
          >
            <Typography component="span" variant="inherit">
              Повторить
            </Typography>
          </Button>
        </div>
      )}
    </section>
  );
};

export const NewAppealFundraiser = ({
  appeal,
  personId,
  personName,
  organizationId,
  onSaved,
  onBack,
  onBusyChange,
}: {
  appeal: Appeal;
  personId: string;
  personName: string;
  organizationId: number;
  onSaved: (fundraiser: AppealFundraiser, overview?: PersonOverview) => void;
  onBack: () => void;
  onBusyChange: (busy: boolean) => void;
}) => {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const request = useRef<AbortController>(null);
  const attempt = useRef<{ payload: string; key: string }>(null);
  useEffect(() => () => request.current?.abort(), []);

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (request.current) return;
    const values = new FormData(event.currentTarget);
    const rawPurpose = values.get('purpose');
    const purpose = typeof rawPurpose === 'string' ? rawPurpose.trim() : '';
    const rawAmount = values.get('amount');
    const amountRub = typeof rawAmount === 'string' ? Number(rawAmount) : 0;
    if (
      !purpose ||
      [...purpose].length > 500 ||
      !Number.isInteger(amountRub) ||
      amountRub < 1 ||
      amountRub > 100_000_000
    ) {
      setMessage('Укажите цель и сумму сбора в целых рублях.');
      return;
    }
    const input = { purpose, amountRub };
    const payload = JSON.stringify(input);
    if (attempt.current?.payload !== payload)
      attempt.current = { payload, key: crypto.randomUUID() };
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);
    onBusyChange(true);
    setMessage('');
    try {
      const fundraiser = await createAppealFundraiser(
        personId,
        appeal.id,
        organizationId,
        input,
        attempt.current.key,
        controller.signal,
      );
      const overview = await getPersonOverview(
        personId,
        organizationId,
        controller.signal,
      ).catch(() => undefined);
      if (!controller.signal.aborted) onSaved(fundraiser, overview);
    } catch (reason) {
      if (controller.signal.aborted) return;
      const status = isAxiosError(reason) ? reason.response?.status : undefined;
      setMessage(
        status === 403
          ? 'У вас нет права создавать сборы.'
          : 'Не удалось создать черновик. Проверьте данные и повторите.',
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
      <div className={styles.appeals__summary}>
        <Typography variant="inherit" className={styles.appeals__meta}>
          Сбор по обращению
        </Typography>
        <Typography
          component="h3"
          variant="h3"
          className={styles.drawer__subtitle}
        >
          {appeal.title}
        </Typography>
        <Typography variant="inherit" className={styles.appeals__meta}>
          {appeal.number} · {displayDate(appeal.createdAt)}
        </Typography>
      </div>
      <Typography variant="inherit" className={styles.appeals__description}>
        Подопечный · {personName}
      </Typography>
      <Input
        as="textarea"
        name="purpose"
        label="Цель сбора"
        defaultValue={appeal.title}
        rows={3}
        maxLength={500}
        required
        disabled={busy}
      />
      <Input
        type="number"
        name="amount"
        label="Сумма сбора, ₽"
        placeholder="Например, 150000"
        min={1}
        max={100_000_000}
        step={1}
        required
        disabled={busy}
      />
      <Typography variant="inherit" className={styles.appeals__description}>
        Черновик сохранится в карточке обращения.
      </Typography>
      {message && (
        <Typography
          role="alert"
          variant="inherit"
          className={styles.appeals__description}
        >
          {message}
        </Typography>
      )}
      <Button
        type="submit"
        className={styles['appeals__submit']}
        disabled={busy}
      >
        <Typography component="span" variant="inherit">
          {busy ? 'Сохраняем…' : 'Создать черновик сбора'}
        </Typography>
      </Button>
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
    </form>
  );
};
