import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import { Button, Typography } from '@/shared/ui';

import {
  downloadNewsAttachment,
  isNewsAttachmentApiPath,
  type NewsMedia,
} from '../api/news-api';
import {
  getDownloadName,
  getNewsAttachmentName,
  getNewsAttachmentSource,
  readNewsAttachment,
} from '../model/news-attachments';
import styles from './news.module.scss';

const AttachmentDownload = ({
  source,
  name,
}: {
  source: string;
  name: string;
}) => {
  const request = useRef<AbortController>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => () => request.current?.abort(), []);

  const download = async () => {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setPending(true);
    try {
      const { data, disposition } = await downloadNewsAttachment(
        source,
        controller.signal,
      );
      if (controller.signal.aborted) return;
      const url = URL.createObjectURL(data);
      const link = document.createElement('a');
      link.href = url;
      link.download = getDownloadName(disposition, name);
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      if (!controller.signal.aborted)
        toast.error('Не удалось скачать вложение. Попробуйте ещё раз.');
    } finally {
      if (!controller.signal.aborted) setPending(false);
      request.current = null;
    }
  };

  return isNewsAttachmentApiPath(source) ? (
    <Button
      variant="outline"
      className={styles['news__secondary-action']}
      onClick={() => void download()}
      disabled={pending}
      aria-label={`Скачать: ${name}`}
    >
      <Typography
        component="span"
        variant="inherit"
        className={styles['news__action-label']}
      >
        {pending ? 'Загружаем…' : 'Скачать'}
      </Typography>
    </Button>
  ) : (
    <Typography
      component="a"
      variant="inherit"
      href={source}
      target="_blank"
      rel="noreferrer"
      className={styles['news__secondary-action']}
      aria-label={`Открыть: ${name}`}
    >
      Открыть
    </Typography>
  );
};

export const NewsAttachments = ({ media }: { media?: NewsMedia | null }) => {
  const files = media?.flatMap((entry, index) => {
    const file = readNewsAttachment(entry);
    const source = getNewsAttachmentSource(file);
    return source
      ? [{ source, name: getNewsAttachmentName(file, index), index }]
      : [];
  });
  if (!files?.length) return null;

  return (
    <section
      className={styles['news__article-attachments']}
      aria-labelledby="news-attachments-title"
    >
      <Typography
        component="h2"
        variant="h5"
        id="news-attachments-title"
        className={styles['news__section-title']}
      >
        Вложения
      </Typography>
      <ul className={styles['news__attachment-list']}>
        {files.map(({ source, name, index }) => (
          <li key={index} className={styles['news__attachment-row']}>
            <Typography
              component="span"
              variant="inherit"
              className={styles['news__attachment-name']}
            >
              {name}
            </Typography>
            <AttachmentDownload source={source} name={name} />
          </li>
        ))}
      </ul>
    </section>
  );
};
