import { useEffect, useState } from 'react';
import { Link } from 'react-router';

import { Button, NoticeToast, Typography } from '@/shared/ui';

import {
  getFeaturedNews,
  getNewsHref,
  getNewsStatus,
  listNews,
  type News,
  type NewsChoice,
} from '../api/news-api';
import readArrowUrl from '../assets/read-arrow.svg';
import { FeaturedNews } from './featured-news';
import styles from './news.module.scss';
import { NewsCover } from './news-cover';

type Feed = {
  items: News[];
  featured?: News;
  nextId: number | null;
  canCreate: boolean;
};

export const NewsFeed = ({
  organizationId,
  categoryId,
  categories,
  onAccess,
}: {
  organizationId?: number;
  categoryId?: number;
  categories?: NewsChoice[];
  onAccess: (access: { organizationId?: number; canCreate: boolean }) => void;
}) => {
  const [feed, setFeed] = useState<Feed>();
  const [beforeId, setBeforeId] = useState<number>();
  const [attempt, setAttempt] = useState(0);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    void Promise.all([
      listNews(organizationId, categoryId, beforeId, signal),
      beforeId
        ? undefined
        : getFeaturedNews(organizationId, categoryId, signal).catch(
            () => undefined,
          ),
    ])
      .then(([{ items, canCreate, next_before_id }, featured]) => {
        if (signal.aborted) return;
        const published = items.filter(
          (item) => getNewsStatus(item) === 'Опубликовано',
        );
        setFeed((previous) => ({
          items: beforeId && previous ? [...previous.items, ...items] : items,
          featured: beforeId
            ? previous?.featured
            : (featured ??
              published.find((item) => item.on_main_page) ??
              published[0]),
          nextId: next_before_id,
          canCreate,
        }));
        onAccess({ organizationId, canCreate });
        setLoading(false);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setFailed(true);
        setLoading(false);
      });

    return () => controller.abort();
  }, [organizationId, categoryId, beforeId, attempt, onAccess]);

  const retry = () => {
    setFailed(false);
    setLoading(true);
    setAttempt((value) => value + 1);
  };

  const loadMore = (nextId: number) => {
    setLoading(true);
    setBeforeId(nextId);
  };

  const cards = feed?.items.filter(({ id }) => id !== feed.featured?.id) ?? [];
  const canCreate = feed?.canCreate;
  const categoryName = categories?.find(
    ({ id }) => id === feed?.featured?.cat_id,
  )?.title;

  return (
    <>
      {feed?.featured && (
        <FeaturedNews
          item={feed.featured}
          categoryName={categoryName}
          feedCategoryId={categoryId}
        />
      )}
      {feed?.featured && cards.length > 0 && (
        <Typography
          component="h2"
          variant="h5"
          className={styles['news__section-title']}
        >
          Другие новости
        </Typography>
      )}
      {cards.length > 0 && (
        <ul className={styles.news__grid}>
          {cards.map((item) => {
            const status = getNewsStatus(item);
            const titleId = `news-card-title-${item.id}`;
            return (
              <li key={item.id} className={styles.news__tile}>
                <Link
                  className={styles.news__card}
                  to={getNewsHref(item)}
                  state={{ categoryId }}
                  aria-labelledby={titleId}
                >
                  <NewsCover
                    source={
                      item.photo?.medium ||
                      item.photo?.small ||
                      item.photo?.original
                    }
                    className={styles['news__card-cover']}
                  />
                  <div className={styles.news__meta}>
                    <Typography
                      variant="inherit"
                      component="span"
                      className={styles.news__date}
                    >
                      {item.date}
                    </Typography>
                    {canCreate && (
                      <Typography
                        variant="inherit"
                        component="span"
                        className={styles.news__tag}
                      >
                        {status}
                      </Typography>
                    )}
                  </div>
                  <div className={styles['news__card-copy']}>
                    <Typography
                      component="h2"
                      variant="h5"
                      id={titleId}
                      className={styles['news__card-title']}
                    >
                      {item.title}
                    </Typography>
                    {item.preview && (
                      <Typography
                        variant="inherit"
                        className={styles.news__preview}
                      >
                        {item.preview}
                      </Typography>
                    )}
                  </div>
                  <div className={styles['news__card-footer']}>
                    <Typography
                      component="span"
                      variant="inherit"
                      className={styles['news__read-label']}
                    >
                      Открыть
                    </Typography>
                    <img
                      className={styles['news__read-arrow']}
                      src={readArrowUrl}
                      alt=""
                    />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {loading && (
        <Typography role="status" className={styles.news__message}>
          Загружаем новости…
        </Typography>
      )}
      {failed && (
        <>
          <NoticeToast message="Не удалось загрузить новости." />
          <Button
            variant="outline"
            className={styles['news__secondary-action']}
            onClick={retry}
          >
            <Typography
              component="span"
              variant="inherit"
              className={styles['news__action-label']}
            >
              Повторить
            </Typography>
          </Button>
        </>
      )}
      {feed?.items.length === 0 && !feed.featured && (
        <Typography className={styles.news__message}>
          {categoryId
            ? 'В этой рубрике пока нет новостей.'
            : canCreate
              ? 'Новостей пока нет. Добавьте первую публикацию.'
              : 'Новостей пока нет.'}
        </Typography>
      )}
      {feed?.nextId != null && !failed && (
        <Button
          variant="outline"
          className={styles['news__secondary-action']}
          disabled={loading}
          onClick={() => loadMore(feed.nextId!)}
        >
          <Typography
            component="span"
            variant="inherit"
            className={styles['news__action-label']}
          >
            Показать ещё
          </Typography>
        </Button>
      )}
    </>
  );
};
