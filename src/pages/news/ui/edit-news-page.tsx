import { Link, useParams } from 'react-router';

import { Button, NoticeToast, Typography } from '@/shared/ui';

import { useNewsDocument } from '../model/use-news-document';
import styles from './news.module.scss';
import { NewsEditor } from './news-editor';

export const EditNewsPage = () => {
  const { newsId = '' } = useParams();
  const { state, reload } = useNewsDocument(newsId, true);
  const document = state?.status === 'ready' ? state.document : undefined;

  if (document?.etag) {
    return (
      <NewsEditor
        key={document.item.id}
        editing={{ item: document.item, etag: document.etag }}
        organizationId={document.item.organization_id}
      />
    );
  }

  return (
    <section className={`${styles.news} ${styles['news--editor']} route-enter`}>
      <Typography
        component={Link}
        to={`/#news/${newsId}`}
        variant="inherit"
        className={styles.news__back}
      >
        ← К новости
      </Typography>
      <Typography component="h1" variant="h1" className={styles.news__title}>
        Редактировать новость
      </Typography>
      {state ? (
        <NoticeToast
          message={
            state.status === 'not-found'
              ? 'Новость недоступна для редактирования.'
              : 'Не удалось загрузить данные для редактирования.'
          }
        />
      ) : (
        <Typography role="status" className={styles.news__message}>
          Загружаем новость…
        </Typography>
      )}
      {(state?.status === 'error' || document) && (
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
