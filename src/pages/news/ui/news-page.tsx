import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';

import { useSession } from '@/features/auth';
import {
  Button,
  NoticeToast,
  Typography,
  WorkspaceBar,
  WorkspaceHero,
} from '@/shared/ui';

import { getNewsChoices } from '../api/news-api';
import { getNewsFeedHref } from '../model/news-feed-route';
import styles from './news.module.scss';
import { NewsFeed } from './news-feed';

export const NewsPage = () => {
  const { session } = useSession();
  const organizationId =
    session.status === 'authenticated'
      ? session.user.organization_id
      : undefined;
  const { search } = useLocation();
  const navigate = useNavigate();
  const categoryValue = new URLSearchParams(search).get('category') ?? '';
  const categoryId =
    /^\d+$/.test(categoryValue) && Number.isSafeInteger(Number(categoryValue))
      ? Number(categoryValue) || undefined
      : undefined;
  const title = organizationId ? 'Новости фонда' : 'Новости фондов';
  const [access, setAccess] = useState<{
    organizationId?: number;
    canCreate: boolean;
  }>();
  const [categories, setCategories] =
    useState<Awaited<ReturnType<typeof getNewsChoices>>>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const canCreate =
    access?.organizationId === organizationId && access?.canCreate;

  useEffect(() => {
    const controller = new AbortController();
    void getNewsChoices('categories', controller.signal)
      .then((items) => {
        if (!controller.signal.aborted) setCategories(items);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, [attempt]);

  const selectCategory = (id?: number) => {
    if (categoryId !== id)
      void navigate(getNewsFeedHref(id), { preventScrollReset: true });
  };

  const retryCategories = () => {
    setFailed(false);
    setAttempt((value) => value + 1);
  };

  return (
    <section className={`${styles.news} route-enter`}>
      <div className={styles.news__heading}>
        <WorkspaceBar title={title} />
        <WorkspaceHero
          title={title}
          description={
            canCreate
              ? 'Публикации и черновики вашей организации.'
              : 'Последние публикации о работе фондов.'
          }
          addLink={
            canCreate
              ? { to: '/#news/new', label: 'Добавить новость' }
              : undefined
          }
          caption={canCreate ? 'Черновик → публикация' : undefined}
        />
      </div>
      <hr className={styles.news__divider} />

      {(Boolean(categories?.length) || categoryId) && (
        <fieldset className={styles.news__rubrics}>
          <Typography
            component="legend"
            variant="inherit"
            className={styles['news__rubrics-title']}
          >
            Рубрики
          </Typography>
          <div className={styles['news__rubrics-options']}>
            <Button
              className={styles.news__rubric}
              variant="ghost"
              aria-pressed={!categoryId}
              onClick={() => selectCategory()}
            >
              <Typography
                component="span"
                variant="inherit"
                className={styles['news__action-label']}
              >
                Все новости
              </Typography>
            </Button>
            {categories?.map(({ id, title }) => (
              <Button
                key={id}
                className={styles.news__rubric}
                variant="ghost"
                aria-pressed={categoryId === id}
                onClick={() => selectCategory(id)}
              >
                <Typography
                  component="span"
                  variant="inherit"
                  className={styles['news__action-label']}
                >
                  {title}
                </Typography>
              </Button>
            ))}
          </div>
        </fieldset>
      )}
      {failed && (
        <>
          <NoticeToast message="Не удалось загрузить рубрики." />
          <Button
            variant="outline"
            className={styles['news__secondary-action']}
            onClick={retryCategories}
          >
            <Typography
              component="span"
              variant="inherit"
              className={styles['news__action-label']}
            >
              Повторить загрузку рубрик
            </Typography>
          </Button>
        </>
      )}

      <NewsFeed
        key={`${organizationId ?? ''}:${categoryId ?? ''}`}
        organizationId={organizationId}
        categoryId={categoryId}
        categories={categories}
        onAccess={setAccess}
      />
    </section>
  );
};
