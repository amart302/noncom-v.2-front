import { isAxiosError } from 'axios';
import { useEffect, useState } from 'react';

import { Button, Typography } from '@/shared/ui';

import type { PersonOverview } from '../api/person-overview-api';
import {
  getPersonPrintTemplates,
  type PersonPrintDocument,
  type PersonPrintTemplate,
  preparePersonPrintDocument,
} from '../api/person-print-api';
import chevronUrl from '../assets/chevron.svg';
import fileUrl from '../assets/file.svg';
import uploadUrl from '../assets/upload.svg';
import { displayDate } from '../model/person-date';
import { openPersonPrintSheet } from './open-person-print-sheet';
import styles from './person-print-documents.module.scss';

export const PersonPrintDocuments = ({
  organizationId,
  onOpen,
  onAttach,
  canAttach,
}: {
  organizationId: number;
  onOpen: (template: PersonPrintTemplate) => void;
  onAttach: () => void;
  canAttach: boolean;
}) => {
  const [templates, setTemplates] = useState<PersonPrintTemplate[] | 'error'>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const request = new AbortController();
    void getPersonPrintTemplates(organizationId, request.signal).then(
      (items) => {
        if (!request.signal.aborted) setTemplates(items);
      },
      () => {
        if (!request.signal.aborted) setTemplates('error');
      },
    );
    return () => request.abort();
  }, [organizationId, attempt]);

  return (
    <section className={styles.print} aria-labelledby="person-print-title">
      {Array.isArray(templates) &&
        templates.some((template) => !template.approvedAt) && (
          <div className={styles.print__notice}>
            <Typography variant="inherit" className={styles.print__name}>
              Демонстрация заполнения и печати
            </Typography>
            <Typography variant="inherit" className={styles.print__meta}>
              Рабочие формы будут доступны после утверждения шаблонов.
            </Typography>
          </div>
        )}
      <Typography
        component="h2"
        variant="h2"
        id="person-print-title"
        className={styles.print__heading}
      >
        Подготовить документ
      </Typography>
      {!templates && (
        <Typography
          role="status"
          variant="inherit"
          className={styles.print__meta}
        >
          Загружаем шаблоны…
        </Typography>
      )}
      {templates === 'error' && (
        <div className={styles.print__notice}>
          <Typography
            role="alert"
            variant="inherit"
            className={styles.print__meta}
          >
            Не удалось загрузить шаблоны документов.
          </Typography>
          <Button
            variant="outline"
            className={styles.print__button}
            onClick={() => {
              setTemplates(undefined);
              setAttempt((value) => value + 1);
            }}
          >
            <Typography
              component="span"
              variant="inherit"
              className={styles.print__label}
            >
              Повторить
            </Typography>
          </Button>
        </div>
      )}
      {Array.isArray(templates) &&
        (templates.length > 0 ? (
          <ul className={styles.print__list}>
            {templates.map((template) => (
              <li
                key={JSON.stringify([template.id, template.version])}
                className={styles.print__item}
              >
                <Button
                  variant="ghost"
                  size="none"
                  className={styles.print__row}
                  onClick={() => onOpen(template)}
                >
                  <span className={styles.print__tile}>
                    <img className={styles.print__icon} src={fileUrl} alt="" />
                  </span>
                  <span className={styles.print__copy}>
                    <Typography
                      component="span"
                      variant="inherit"
                      className={styles.print__name}
                    >
                      {template.name}
                    </Typography>
                    <Typography
                      component="span"
                      variant="inherit"
                      className={styles.print__meta}
                    >
                      {template.approvedAt
                        ? `Версия ${template.version} · утверждён ${displayDate(template.approvedAt)}`
                        : template.id === 'publication'
                          ? 'По необходимости · не оформлено'
                          : 'Стандартный документ · демонстрационный шаблон'}
                    </Typography>
                  </span>
                  <img className={styles.print__icon} src={chevronUrl} alt="" />
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <Typography variant="inherit" className={styles.print__meta}>
            Шаблонов документов пока нет.
          </Typography>
        ))}
      <Button
        className={styles.print__attach}
        variant="ghost"
        disabled={!canAttach}
        onClick={onAttach}
      >
        <img className={styles.print__icon} src={uploadUrl} alt="" />
        <Typography
          component="span"
          variant="inherit"
          className={styles.print__label}
        >
          Прикрепить подписанный экземпляр
        </Typography>
      </Button>
    </section>
  );
};

const previewFields = (card: PersonOverview['card']) => ({
  name: { label: 'ФИО подопечного', value: card.profile.name },
  dob: { label: 'Дата рождения', value: card.profile.dob },
  number: { label: 'Номер карточки', value: card.number },
  representative: {
    label: 'Законный представитель',
    value: card.profile.representative?.name,
  },
});

type Preparation =
  | { kind: 'ready'; document: PersonPrintDocument }
  | { kind: 'error'; status?: number };

export const PersonPrintPreview = ({
  card,
  organizationId,
  template,
  onEdit,
  onClose,
}: {
  card: PersonOverview['card'];
  organizationId: number;
  template: PersonPrintTemplate;
  onEdit: () => void;
  onClose: (refresh: boolean) => void;
}) => {
  const [result, setResult] = useState<Preparation>();
  const [attempt, setAttempt] = useState(0);
  const [popupBlocked, setPopupBlocked] = useState(false);
  const approved = Boolean(template.approvedAt);
  const fields = previewFields(card);
  const sampleFacts = [
    { ...fields.name, value: fields.name.value || 'Не указано' },
    {
      ...fields.dob,
      value: fields.dob.value ? displayDate(fields.dob.value) : 'Не указана',
    },
    { ...fields.number, value: fields.number.value || 'Не указан' },
    { label: 'Фонд карточки', value: card.originFundName || 'Не указан' },
  ];

  useEffect(() => {
    if (!approved) return;
    const request = new AbortController();
    void preparePersonPrintDocument(
      card.id,
      organizationId,
      template,
      request.signal,
    ).then(
      (document) => {
        if (!request.signal.aborted) setResult({ kind: 'ready', document });
      },
      (error: unknown) => {
        if (request.signal.aborted) return;
        const status = isAxiosError(error) ? error.response?.status : undefined;
        setResult({ kind: 'error', status });
      },
    );
    return () => request.abort();
  }, [card.id, organizationId, template, approved, attempt]);

  const missing = Object.entries(fields)
    .filter(
      ([key, { value }]) =>
        template.placeholders.includes(key) && !value?.trim(),
    )
    .map(([, { label }]) => label);
  const prepared = result?.kind === 'ready' ? result.document : undefined;
  const error = result?.kind === 'error' ? result : undefined;
  const isMissing = error?.status === 422;
  const isOutdated = error?.status === 404 || error?.status === 409;
  const isForbidden = error?.status === 401 || error?.status === 403;

  const openPrintPage = () => {
    if (approved && !prepared) return;
    const opened = openPersonPrintSheet(
      prepared
        ? { kind: 'approved', title: prepared.name, text: prepared.body }
        : { kind: 'sample', title: template.name, facts: sampleFacts },
    );
    setPopupBlocked(!opened);
  };

  return (
    <div className={styles.print__panel}>
      <div className={styles.print__copy}>
        <Typography
          component="h3"
          variant="h2"
          className={styles.print__heading}
        >
          {template.name}
        </Typography>
        <Typography variant="inherit" className={styles.print__meta}>
          {approved ? `Версия ${template.version}` : 'Демонстрационный шаблон'}
        </Typography>
      </div>
      {!approved && (
        <section
          className={styles.print__sample}
          aria-labelledby="print-sample-title"
        >
          <Typography
            component="h4"
            id="print-sample-title"
            variant="inherit"
            className={styles.print__name}
          >
            Шаблон не утверждён
          </Typography>
          <dl className={styles.print__facts}>
            {sampleFacts.map(({ label, value }) => (
              <div key={label} className={styles.print__fact}>
                <Typography
                  component="dt"
                  variant="inherit"
                  className={styles.print__meta}
                >
                  {label}
                </Typography>
                <Typography
                  component="dd"
                  variant="inherit"
                  className={styles.print__name}
                >
                  {value}
                </Typography>
              </div>
            ))}
          </dl>
          <Typography variant="inherit" className={styles.print__meta}>
            Демонстрационный черновик. Шаблон не утверждён для подписания и
            оформления.
          </Typography>
        </section>
      )}
      {approved && !result && (
        <Typography
          role="status"
          variant="inherit"
          className={styles.print__meta}
        >
          Подготавливаем документ…
        </Typography>
      )}
      {error && (
        <div className={styles.print__notice}>
          <Typography
            role="alert"
            variant="inherit"
            className={styles.print__meta}
          >
            {isMissing
              ? missing.length
                ? `Заполните данные в карточке. Не хватает полей: ${missing.join(', ')}.`
                : 'Сервер не смог заполнить шаблон. Проверьте данные в карточке.'
              : isOutdated
                ? 'Эта версия шаблона или карточка недоступна. Вернитесь к списку шаблонов.'
                : isForbidden
                  ? 'У вас нет доступа к подготовке документа.'
                  : 'Не удалось подготовить документ.'}
          </Typography>
          {isMissing && (
            <Button
              className={styles.print__button}
              variant="outline"
              onClick={onEdit}
            >
              <Typography
                component="span"
                variant="inherit"
                className={styles.print__label}
              >
                Редактировать карточку
              </Typography>
            </Button>
          )}
          {!isMissing && !isOutdated && !isForbidden && (
            <Button
              className={styles.print__button}
              variant="outline"
              onClick={() => {
                setResult(undefined);
                setAttempt((value) => value + 1);
              }}
            >
              <Typography
                component="span"
                variant="inherit"
                className={styles.print__label}
              >
                Повторить
              </Typography>
            </Button>
          )}
        </div>
      )}
      {prepared && (
        <>
          <Typography variant="inherit" className={styles.print__meta}>
            Утверждён {displayDate(prepared.approvedAt ?? '')}
            {prepared.approvedBy && ` · ${prepared.approvedBy}`}
          </Typography>
          <Typography variant="inherit" className={styles.print__preview}>
            {prepared.body}
          </Typography>
        </>
      )}
      {popupBlocked && (
        <Typography
          role="alert"
          variant="inherit"
          className={styles.print__meta}
        >
          Браузер заблокировал страницу печати. Разрешите открытие новой вкладки
          и повторите.
        </Typography>
      )}
      <div className={styles.print__actions}>
        <Button
          className={styles.print__primary}
          disabled={approved && !prepared}
          onClick={openPrintPage}
        >
          <Typography
            component="span"
            variant="inherit"
            className={styles.print__label}
          >
            Открыть для печати
          </Typography>
        </Button>
        <Button variant="outline" onClick={() => onClose(isOutdated)}>
          <Typography
            component="span"
            variant="inherit"
            className={styles.print__label}
          >
            {isOutdated ? 'Обновить список шаблонов' : 'К списку шаблонов'}
          </Typography>
        </Button>
      </div>
    </div>
  );
};
