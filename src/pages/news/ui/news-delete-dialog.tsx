import { isAxiosError } from 'axios';
import { useEffect, useId, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { toast } from 'sonner';

import { Button, NoticeToast, Typography } from '@/shared/ui';

import { deleteNews, type News } from '../api/news-api';
import styles from './news.module.scss';

export const NewsDeleteDialog = ({
  item,
  etag,
  onConflict,
}: {
  item: News;
  etag: string;
  onConflict: () => void;
}) => {
  const titleId = useId();
  const descriptionId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const request = useRef<AbortController>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => () => request.current?.abort(), []);

  const open = () => {
    setError('');
    dialog.current?.showModal();
  };

  const remove = async () => {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setPending(true);
    setError('');
    try {
      await deleteNews(item.id, etag, controller.signal);
      if (controller.signal.aborted) return;
      dialog.current?.close();
      toast.success('Новость удалена.');
      void navigate('/#news', { replace: true });
    } catch (error) {
      if (controller.signal.aborted) return;
      const status = isAxiosError(error) ? error.response?.status : undefined;
      if (status === 412) {
        dialog.current?.close();
        onConflict();
        return;
      }
      setError(
        status === 403 || status === 404
          ? 'Новость удалена или у вас больше нет права её удалить.'
          : 'Не удалось удалить новость. Попробуйте ещё раз.',
      );
    } finally {
      if (!controller.signal.aborted) setPending(false);
      request.current = null;
    }
  };

  return (
    <>
      <Button
        variant="outline"
        className={styles['news__danger-action']}
        onClick={open}
      >
        <Typography
          component="span"
          variant="inherit"
          className={styles['news__action-label']}
        >
          Удалить
        </Typography>
      </Button>
      <dialog
        ref={dialog}
        className={styles.news__dialog}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        onCancel={(event) => {
          if (request.current) event.preventDefault();
        }}
      >
        <div className={styles['news__dialog-content']}>
          <Typography
            component="h2"
            variant="h5"
            id={titleId}
            className={styles['news__dialog-title']}
          >
            Удалить новость?
          </Typography>
          <Typography
            id={descriptionId}
            className={styles['news__dialog-description']}
          >
            Новость «{item.title}» будет удалена из ленты.
          </Typography>
          {error && <NoticeToast message={error} />}
          <div className={styles.news__actions}>
            <Button
              variant="outline"
              className={styles['news__secondary-action']}
              onClick={() => dialog.current?.close()}
              disabled={pending}
              autoFocus
            >
              <Typography
                component="span"
                variant="inherit"
                className={styles['news__action-label']}
              >
                Отмена
              </Typography>
            </Button>
            <Button
              variant="outline"
              className={styles['news__danger-action']}
              onClick={() => void remove()}
              disabled={pending}
            >
              <Typography
                component="span"
                variant="inherit"
                className={styles['news__action-label']}
              >
                {pending ? 'Удаляем…' : 'Удалить новость'}
              </Typography>
            </Button>
          </div>
        </div>
      </dialog>
    </>
  );
};
