import { isAxiosError } from 'axios';
import { useEffect, useRef, useState } from 'react';

import { Button, Typography } from '@/shared/ui';

import {
  type Appeal,
  type AppealFundraiser,
  getPersonAppeal,
  getPersonFundraisers,
} from '../api/person-overview-api';
import chevronUrl from '../assets/chevron.svg';
import fileUrl from '../assets/file.svg';
import { displayDate } from '../model/person-date';
import { formatFundraiserAmount } from '../model/person-fundraiser';
import styles from './person-fundraisers.module.scss';

type FundraisersPage = Awaited<ReturnType<typeof getPersonFundraisers>>;

const FundraiserBadge = ({ status }: { status: string }) =>
  status === 'draft' ? (
    <Typography
      component="span"
      variant="inherit"
      className={styles.fundraisers__badge}
    >
      Черновик
    </Typography>
  ) : null;

export const PersonFundraisers = ({
  personId,
  organizationId,
  revision,
  onOpen,
  onAppeals,
}: {
  personId: string;
  organizationId: number;
  revision: number;
  onOpen: (fundraiser: AppealFundraiser) => void;
  onAppeals: () => void;
}) => {
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{
    revision: number;
    attempt: number;
    page: number;
    data: FundraisersPage | 'error';
  }>();
  const data =
    result?.revision === revision &&
    result.attempt === attempt &&
    result.page === page
      ? result.data
      : undefined;

  useEffect(() => {
    const request = new AbortController();
    void getPersonFundraisers(
      personId,
      organizationId,
      page,
      request.signal,
    ).then(
      (data) => {
        if (request.signal.aborted) return;
        const last = Math.max(1, Math.ceil(data.total / data.pageSize));
        if (page > last) {
          setPage(last);
          return;
        }
        setResult({ revision, attempt, page, data });
      },
      () => {
        if (!request.signal.aborted)
          setResult({ revision, attempt, page, data: 'error' });
      },
    );
    return () => request.abort();
  }, [personId, organizationId, revision, attempt, page]);

  return (
    <section
      className={styles.fundraisers}
      aria-labelledby="person-fundraisers-title"
    >
      <div className={styles.fundraisers__copy}>
        <Typography
          component="h2"
          variant="h2"
          id="person-fundraisers-title"
          className={styles.fundraisers__heading}
        >
          Сборы по обращениям
        </Typography>
        <Typography variant="inherit" className={styles.fundraisers__meta}>
          Каждый сбор связан с обращением. Создать сбор можно в карточке
          обращения.
        </Typography>
      </div>
      {!data && (
        <Typography
          role="status"
          variant="inherit"
          className={styles.fundraisers__meta}
        >
          Загружаем сборы…
        </Typography>
      )}
      {data === 'error' && (
        <div className={styles.fundraisers__copy}>
          <Typography
            role="alert"
            variant="inherit"
            className={styles.fundraisers__meta}
          >
            Не удалось загрузить список сборов.
          </Typography>
          <Button
            variant="outline"
            className={styles.fundraisers__button}
            onClick={() => setAttempt((value) => value + 1)}
          >
            <Typography
              component="span"
              variant="inherit"
              className={styles.fundraisers__label}
            >
              Повторить
            </Typography>
          </Button>
        </div>
      )}
      {data &&
        data !== 'error' &&
        (data.items.length > 0 ? (
          <ul className={styles.fundraisers__list}>
            {data.items.map((fundraiser) => (
              <li className={styles.fundraisers__item} key={fundraiser.id}>
                <Button
                  variant="ghost"
                  size="none"
                  className={styles.fundraisers__row}
                  onClick={() => onOpen(fundraiser)}
                >
                  <span className={styles.fundraisers__copy}>
                    <Typography
                      component="span"
                      variant="inherit"
                      className={styles.fundraisers__name}
                    >
                      {fundraiser.purpose}
                    </Typography>
                    <Typography
                      component="span"
                      variant="inherit"
                      className={styles.fundraisers__meta}
                    >
                      {fundraiser.number}
                      {fundraiser.createdAt &&
                        ` · ${displayDate(fundraiser.createdAt)}`}
                    </Typography>
                    {fundraiser.appealTitle && (
                      <Typography
                        component="span"
                        variant="inherit"
                        className={styles.fundraisers__meta}
                      >
                        {fundraiser.appealTitle}
                      </Typography>
                    )}
                  </span>
                  <span className={styles.fundraisers__values}>
                    <Typography
                      component="span"
                      variant="inherit"
                      className={styles.fundraisers__name}
                    >
                      {formatFundraiserAmount(fundraiser.amountRub)}
                    </Typography>
                    <FundraiserBadge status={fundraiser.status} />
                  </span>
                  <img
                    className={styles.fundraisers__chevron}
                    src={chevronUrl}
                    alt=""
                  />
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <div className={styles.fundraisers__empty}>
            <img className={styles.fundraisers__icon} src={fileUrl} alt="" />
            <Typography
              component="h3"
              variant="h3"
              className={styles.fundraisers__heading}
            >
              Сборов пока нет
            </Typography>
            <Typography variant="inherit" className={styles.fundraisers__meta}>
              Откройте нужное обращение и нажмите «Создать сбор».
            </Typography>
            <Button className={styles.fundraisers__primary} onClick={onAppeals}>
              <Typography
                component="span"
                variant="inherit"
                className={styles.fundraisers__label}
              >
                Перейти к обращениям
              </Typography>
              <img
                className={styles['fundraisers__primary-icon']}
                src={chevronUrl}
                alt=""
              />
            </Button>
          </div>
        ))}
      {data && data !== 'error' && data.total > data.pageSize && (
        <nav
          className={styles.fundraisers__actions}
          aria-label="Страницы сборов"
        >
          <Button
            variant="outline"
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
          >
            <Typography
              component="span"
              variant="inherit"
              className={styles.fundraisers__label}
            >
              Назад
            </Typography>
          </Button>
          <Typography
            component="span"
            variant="inherit"
            className={styles.fundraisers__meta}
          >
            Страница {page}
          </Typography>
          <Button
            variant="outline"
            disabled={page * data.pageSize >= data.total}
            onClick={() => setPage(page + 1)}
          >
            <Typography
              component="span"
              variant="inherit"
              className={styles.fundraisers__label}
            >
              Далее
            </Typography>
          </Button>
        </nav>
      )}
      <div className={styles.fundraisers__notice}>
        <Typography variant="inherit" className={styles.fundraisers__name}>
          Черновик в системе публикаций
        </Typography>
        <Typography variant="inherit" className={styles.fundraisers__meta}>
          Черновики сохраняются в карточке обращения. Публикация сборов пока
          недоступна.
        </Typography>
      </div>
    </section>
  );
};

export const FundraiserDetails = ({
  fundraiser,
  currentAppeal,
  personId,
  organizationId,
  onOpenAppeal,
  onBack,
}: {
  fundraiser: AppealFundraiser;
  currentAppeal?: Appeal;
  personId: string;
  organizationId: number;
  onOpenAppeal: (appeal: Appeal) => void;
  onBack: () => void;
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const pending = useRef<AbortController>(null);
  useEffect(() => () => pending.current?.abort(), []);

  const openAppeal = async () => {
    if (pending.current) return;
    if (currentAppeal?.id === fundraiser.appealId) {
      onOpenAppeal(currentAppeal);
      return;
    }
    const request = new AbortController();
    pending.current = request;
    setLoading(true);
    setError('');
    try {
      const appeal = await getPersonAppeal(
        personId,
        fundraiser.appealId,
        organizationId,
        request.signal,
      );
      if (!request.signal.aborted) onOpenAppeal(appeal);
    } catch (reason) {
      if (request.signal.aborted) return;
      const status = isAxiosError(reason) ? reason.response?.status : undefined;
      setError(
        status === 403
          ? 'У вас нет доступа к связанному обращению.'
          : status === 404
            ? 'Связанное обращение недоступно.'
            : 'Не удалось открыть обращение. Попробуйте ещё раз.',
      );
    } finally {
      pending.current = null;
      if (!request.signal.aborted) setLoading(false);
    }
  };

  return (
    <div className={styles.fundraisers__panel}>
      <div className={styles.fundraisers__copy}>
        <Typography
          component="span"
          variant="inherit"
          className={styles.fundraisers__meta}
        >
          {fundraiser.number}
        </Typography>
        <Typography
          component="h3"
          variant="h2"
          className={styles.fundraisers__heading}
        >
          {fundraiser.purpose}
        </Typography>
        <FundraiserBadge status={fundraiser.status} />
      </div>
      <dl className={styles.fundraisers__facts}>
        {[
          ['Сумма сбора', formatFundraiserAmount(fundraiser.amountRub)],
          ['Фонд', fundraiser.fundName || 'Не указан'],
          [
            'Дата создания',
            fundraiser.createdAt
              ? displayDate(fundraiser.createdAt)
              : 'Не указана',
          ],
        ].map(([label, value]) => (
          <div key={label} className={styles.fundraisers__copy}>
            <Typography
              component="dt"
              variant="inherit"
              className={styles.fundraisers__meta}
            >
              {label}
            </Typography>
            <Typography
              component="dd"
              variant="inherit"
              className={styles.fundraisers__name}
            >
              {value}
            </Typography>
          </div>
        ))}
      </dl>
      <section
        className={styles.fundraisers__related}
        aria-labelledby="fundraiser-appeal-title"
      >
        <Typography
          component="h4"
          id="fundraiser-appeal-title"
          variant="h5"
          className={styles.fundraisers__heading}
        >
          Связанное обращение
        </Typography>
        <Typography variant="inherit" className={styles.fundraisers__name}>
          {currentAppeal?.title ||
            fundraiser.appealTitle ||
            'Обращение подопечного'}
        </Typography>
        {(currentAppeal?.createdAt || fundraiser.appealDate) && (
          <Typography variant="inherit" className={styles.fundraisers__meta}>
            {displayDate(currentAppeal?.createdAt || fundraiser.appealDate)}
          </Typography>
        )}
        {error && (
          <Typography
            role="alert"
            variant="inherit"
            className={styles.fundraisers__meta}
          >
            {error}
          </Typography>
        )}
        <Button
          className={styles.fundraisers__primary}
          disabled={loading}
          onClick={() => void openAppeal()}
        >
          <Typography
            component="span"
            variant="inherit"
            className={styles.fundraisers__label}
          >
            {loading ? 'Открываем обращение…' : 'Открыть обращение'}
          </Typography>
        </Button>
      </section>
      {!currentAppeal && (
        <Button
          variant="outline"
          className={styles.fundraisers__button}
          onClick={onBack}
        >
          <Typography
            component="span"
            variant="inherit"
            className={styles.fundraisers__label}
          >
            К списку сборов
          </Typography>
        </Button>
      )}
    </div>
  );
};
