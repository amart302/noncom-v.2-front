import { Link, useLocation, useParams } from 'react-router';
import { toast } from 'sonner';

import { Button, NoticeToast, Typography } from '@/shared/ui';

import { getNewsStatus } from '../api/news-api';
import { getNewsFeedHref } from '../model/news-feed-route';
import { useNewsDocument } from '../model/use-news-document';
import styles from './news.module.scss';
import { NewsArticleDetails } from './news-article-details';
import { NewsAttachments } from './news-attachments';
import { NewsCover } from './news-cover';
import { NewsDeleteDialog } from './news-delete-dialog';

export const NewsArticlePage = () => {
  const { newsId = '' } = useParams();
  const location = useLocation();
  const { categoryId } =
    (location.state as { categoryId?: number } | null) ?? {};
  const { state: current, reload } = useNewsDocument(newsId);
  const document = current?.status === 'ready' ? current.document : undefined;
  const item = document?.item;

  const handleDeleteConflict = () => {
    toast.warning(
      'Новость уже изменили. Проверьте обновлённую версию перед удалением.',
      { duration: 6500 },
    );
    reload();
  };

  return (
    <section className={`${styles.news} route-enter`}>
      <Typography
        component={Link}
        to={getNewsFeedHref(categoryId)}
        variant="inherit"
        className={styles.news__back}
      >
        ← К новостям
      </Typography>
      {item ? (
        <article className={styles.news__article}>
          <div className={styles['news__article-toolbar']}>
            <div className={styles.news__meta}>
              <Typography
                component="span"
                variant="inherit"
                className={styles.news__date}
              >
                {item.date}
              </Typography>
              {document?.etag && (
                <Typography
                  component="span"
                  variant="inherit"
                  className={styles.news__tag}
                >
                  {getNewsStatus(item)}
                </Typography>
              )}
            </div>
            {document?.etag && (
              <div className={styles['news__article-actions']}>
                <Typography
                  component={Link}
                  to={`/#news/${item.id}/edit`}
                  variant="inherit"
                  className={styles['news__secondary-action']}
                >
                  Редактировать
                </Typography>
                <NewsDeleteDialog
                  item={item}
                  etag={document.etag}
                  onConflict={handleDeleteConflict}
                />
              </div>
            )}
          </div>
          <NewsArticleDetails item={item} />
          <Typography
            component="h1"
            variant="h1"
            className={styles.news__title}
          >
            {item.title}
          </Typography>
          <NewsCover
            source={
              item.photo?.original || item.photo?.medium || item.photo?.small
            }
            className={styles['news__article-cover']}
            alt="Обложка новости"
          />
          {item.preview && (
            <Typography className={styles.news__lead}>
              {item.preview}
            </Typography>
          )}
          {item.text && (
            <Typography className={styles.news__body}>{item.text}</Typography>
          )}
          <NewsAttachments media={item.media} />
        </article>
      ) : current ? (
        <NoticeToast
          message={
            current.status === 'not-found'
              ? 'Новость недоступна.'
              : 'Не удалось открыть новость.'
          }
        />
      ) : (
        <Typography role="status" className={styles.news__message}>
          Загружаем новость…
        </Typography>
      )}
      {current?.status === 'error' && (
        <Button
          variant="outline"
          className={styles['news__secondary-action']}
          onClick={reload}
        >
          <Typography
            component="span"
            variant="inherit"
            className={styles['news__action-label']}
          >
            Повторить
          </Typography>
        </Button>
      )}
    </section>
  );
};
