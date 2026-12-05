import { useEffect, useState } from 'react';

import { Button, Typography } from '@/shared/ui';

import {
  getPersonHistory,
  type PersonHistory,
} from '../api/person-overview-api';
import styles from './person-overview-page.module.scss';

const timestamp = new Intl.DateTimeFormat('ru-RU', {
  dateStyle: 'short',
  timeStyle: 'short',
});

const actionLabels = new Map([
  ['card_created', 'Карточка создана'],
  ['card_updated', 'Карточка изменена'],
  ['card_imported', 'Карточка импортирована'],
  ['card_archived', 'Карточка перемещена в архив'],
  ['card_restored', 'Карточка восстановлена'],
  ['appeal_created', 'Добавлено обращение'],
  ['appeal_updated', 'Обращение изменено'],
  ['appeal_helped', 'Отмечено оказание помощи'],
  ['file_attached', 'Прикреплён файл'],
  ['fundraiser_created', 'Добавлен сбор'],
  ['conversation_added', 'Добавлена запись в журнал общения'],
  ['work_plan_updated', 'Изменён следующий шаг по обращению'],
]);

export const PersonHistoryPanel = ({
  personId,
  organizationId,
}: {
  personId: string;
  organizationId: number;
}) => {
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<PersonHistory | 'error'>();

  useEffect(() => {
    const controller = new AbortController();
    void getPersonHistory(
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
  }, [personId, organizationId, page, attempt]);

  const turnPage = (nextPage: number) => {
    setResult(undefined);
    setPage(nextPage);
  };

  return (
    <div className={styles.audit__body}>
      <Typography component="h2" variant="h3" className={styles.audit__action}>
        Кто и что изменил
      </Typography>
      {result === 'error' ? (
        <>
          <Typography
            role="alert"
            variant="inherit"
            className={styles.appeals__description}
          >
            Не удалось загрузить историю изменений.
          </Typography>
          <Button
            variant="outline"
            className={styles.appeals__button}
            onClick={() => {
              setResult(undefined);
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
          Загружаем историю изменений…
        </Typography>
      ) : (
        <>
          {result.items.length ? (
            <ol className={styles.audit__list}>
              {result.items.map((entry) => (
                <li key={entry.seq} className={styles.audit__item}>
                  <Typography
                    variant="inherit"
                    className={styles.audit__action}
                  >
                    {actionLabels.get(entry.action) ?? 'Изменение карточки'}
                  </Typography>
                  <Typography
                    variant="inherit"
                    className={styles.appeals__meta}
                  >
                    {[
                      timestamp.format(new Date(entry.occurredAt)),
                      entry.actorName,
                      entry.fundName,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </Typography>
                </li>
              ))}
            </ol>
          ) : (
            <Typography
              variant="inherit"
              className={styles.appeals__description}
            >
              Записей в истории пока нет.
            </Typography>
          )}
          {(page > 1 || page * result.pageSize < result.total) && (
            <nav
              className={styles.appeals__pagination}
              aria-label="Страницы истории изменений"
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
        </>
      )}
    </div>
  );
};
