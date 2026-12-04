import { isAxiosError } from 'axios';
import { type SubmitEvent, useEffect, useRef, useState } from 'react';

import { Button, Input, Typography } from '@/shared/ui';

import {
  archivePerson,
  getPersonArchiveCounts,
  type PersonOverview,
} from '../api/person-overview-api';
import warningUrl from '../assets/archive-warning.svg';
import styles from './person-archive-form.module.scss';

const archiveErrors: Partial<Record<number, string>> = {
  401: 'Сессия истекла. Войдите снова.',
  403: 'У вас нет права удалять карточки.',
  404: 'Карточка больше недоступна. Обновите её данные.',
  412: 'Карточка изменилась после открытия. Обновите её данные и подтвердите удаление снова.',
  422: 'Сервер отклонил запрос. Проверьте номер карточки и причину удаления.',
  428: 'Серверу нужна актуальная версия карточки. Обновите её данные.',
};

type ArchiveFormProps = {
  card: PersonOverview['card'];
  relativeCount: number;
  organizationId: number;
  busy: boolean;
  onBusyChange: (busy: boolean) => void;
  onArchived: () => void;
  onRefresh: () => void;
  onCancel: () => void;
};

export const PersonArchiveForm = ({
  card,
  relativeCount,
  organizationId,
  busy,
  onBusyChange,
  onArchived,
  onRefresh,
  onCancel,
}: ArchiveFormProps) => {
  const request = useRef<AbortController>(null);
  const [numberInput, setNumberInput] = useState('');
  const [reasonInput, setReasonInput] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [touched, setTouched] = useState({ number: false, reason: false });
  const [counts, setCounts] =
    useState<Awaited<ReturnType<typeof getPersonArchiveCounts>>>();
  const [serverError, setServerError] = useState<{
    message: string;
    refresh: boolean;
  }>();

  useEffect(() => () => request.current?.abort(), []);

  useEffect(() => {
    const controller = new AbortController();
    void getPersonArchiveCounts(
      card.id,
      organizationId,
      controller.signal,
    ).then((result) => {
      if (!controller.signal.aborted) setCounts(result);
    });
    return () => controller.abort();
  }, [card.id, organizationId]);

  const number = numberInput.trim();
  const reason = reasonInput.trim();
  const reasonLength = [...reason].length;
  const numberError =
    number !== card.number
      ? 'Введите номер этой карточки точно как указан.'
      : undefined;
  const reasonError =
    reasonLength < 3 || reasonLength > 1000
      ? 'Укажите причину длиной от 3 до 1000 символов.'
      : /\p{Cc}/u.test(reason.replace(/[\n\t]/gu, ''))
        ? 'Уберите управляющие символы из причины удаления.'
        : undefined;
  const canSubmit = confirmed && !numberError && !reasonError;

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (request.current || serverError?.refresh || !canSubmit) return;
    setServerError(undefined);

    const controller = new AbortController();
    request.current = controller;
    onBusyChange(true);
    try {
      await archivePerson(
        card,
        organizationId,
        { number, reason },
        controller.signal,
      );
      if (!controller.signal.aborted) onArchived();
    } catch (error) {
      if (controller.signal.aborted) return;
      const status = isAxiosError(error) ? error.response?.status : undefined;
      setServerError({
        message:
          (status && archiveErrors[status]) ||
          'Не удалось подтвердить архивирование. Проверьте карточку перед повторной попыткой.',
        refresh:
          status === undefined ||
          status === 404 ||
          status === 412 ||
          status === 428 ||
          status >= 500,
      });
    } finally {
      request.current = null;
      if (!controller.signal.aborted) onBusyChange(false);
    }
  };

  const resources = [
    ['Обращения', counts?.appeals],
    ['Сборы', counts?.fundraisers],
    ['Файлы', counts?.files],
    ['Семейные связи', relativeCount],
  ] as const;

  return (
    <form
      className={styles.archive}
      onSubmit={(event) => void handleSubmit(event)}
      noValidate
    >
      <div className={styles.archive__warning}>
        <img
          className={styles['archive__warning-icon']}
          src={warningUrl}
          alt=""
        />
        <div className={styles.archive__identity}>
          <Typography
            component="h3"
            variant="h3"
            className={styles.archive__title}
          >
            Удалить из общей базы?
          </Typography>
          <Typography variant="p" className={styles.archive__name}>
            {card.profile.name}
          </Typography>
          <Typography variant="inherit" className={styles.archive__number}>
            {card.number}
          </Typography>
        </div>
      </div>
      <Typography variant="inherit" className={styles.archive__description}>
        Карточка исчезнет из реестра, поиска и семейных связей. Обращения,
        сборы, файлы и история сохранятся в архиве.
      </Typography>
      <dl className={styles.archive__counts} aria-busy={!counts}>
        {resources.map(([label, total]) => (
          <div className={styles.archive__count} key={label}>
            <Typography
              component="dt"
              variant="inherit"
              className={styles.archive__description}
            >
              {label}
            </Typography>
            <Typography
              component="dd"
              variant="inherit"
              className={styles['archive__count-value']}
            >
              {total ?? (counts ? 'Недоступно' : 'Загрузка…')}
            </Typography>
          </div>
        ))}
      </dl>
      <div className={styles.archive__fields}>
        <Input
          as="textarea"
          label="Причина удаления"
          placeholder="Например, ошибочно созданная карточка"
          rows={3}
          required
          disabled={busy}
          value={reasonInput}
          onChange={(event) => setReasonInput(event.target.value)}
          onBlur={() => setTouched((current) => ({ ...current, reason: true }))}
          error={touched.reason ? reasonError : undefined}
          aria-describedby="person-archive-reason-hint"
          className={styles.archive__input}
        />
        <Typography
          id="person-archive-reason-hint"
          variant="inherit"
          className={styles.archive__description}
        >
          От 3 до 1000 символов
        </Typography>
        <Input
          label={`Для подтверждения введите ${card.number}`}
          required
          disabled={busy}
          value={numberInput}
          onChange={(event) => setNumberInput(event.target.value)}
          onBlur={() => setTouched((current) => ({ ...current, number: true }))}
          error={touched.number ? numberError : undefined}
          autoComplete="off"
          className={styles.archive__input}
        />
        <Input
          type="checkbox"
          label="Понимаю, что карточка будет удалена из общей базы"
          checked={confirmed}
          onChange={(event) => setConfirmed(event.target.checked)}
          required
          disabled={busy}
          className={styles.archive__checkbox}
        />
      </div>
      <Typography variant="inherit" className={styles.archive__description}>
        Администратор сможет восстановить карточку. Семейные связи нужно будет
        добавить заново. Автор, время и причина удаления попадут в историю
        изменений.
      </Typography>
      {serverError && (
        <Typography
          role="alert"
          variant="inherit"
          className={styles.archive__error}
        >
          {serverError.message}
        </Typography>
      )}
      <div className={styles.archive__actions}>
        <Button
          variant="ghost"
          size="none"
          disabled={busy}
          onClick={onCancel}
          className={`${styles.archive__button} ${styles['archive__button--cancel']}`}
        >
          <Typography
            component="span"
            variant="inherit"
            className={styles['archive__button-label']}
          >
            Отмена
          </Typography>
        </Button>
        {serverError?.refresh ? (
          <Button onClick={onRefresh} className={styles.archive__button}>
            <Typography
              component="span"
              variant="inherit"
              className={styles['archive__button-label']}
            >
              Обновить карточку
            </Typography>
          </Button>
        ) : (
          <Button
            variant="ghost"
            size="none"
            type="submit"
            disabled={busy || !canSubmit}
            className={`${styles.archive__button} ${styles['archive__button--danger']}`}
          >
            <Typography
              component="span"
              variant="inherit"
              className={styles['archive__button-label']}
            >
              {busy ? 'Перемещаем в архив…' : 'Удалить карточку'}
            </Typography>
          </Button>
        )}
      </div>
    </form>
  );
};
