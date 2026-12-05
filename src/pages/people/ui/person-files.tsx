import { isAxiosError } from 'axios';
import {
  type ChangeEvent,
  type SubmitEvent,
  useEffect,
  useRef,
  useState,
} from 'react';

import { Button, Input, Typography } from '@/shared/ui';

import {
  addPersonFiles,
  type FileCategory,
  getPersonFile,
  getPersonFiles,
  type PersonFile,
} from '../api/person-files-api';
import {
  getPersonOverview,
  type PersonOverview,
} from '../api/person-overview-api';
import chevronUrl from '../assets/chevron.svg';
import fileUrl from '../assets/file.svg';
import uploadUrl from '../assets/upload.svg';
import { displayDate } from '../model/person-date';
import { attachmentId, type DraftAttachment } from '../model/person-draft';
import { reasonForFiles } from '../model/person-validation';
import styles from './person-files.module.scss';

const categories: Record<FileCategory, string> = {
  identity: 'Документы личности',
  medical: 'Медицинские',
  consents: 'Согласия',
  other: 'Другие',
};

const filters = { all: 'Все', ...categories };
const formatSize = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 1 });
const fileSize = (bytes: number) => {
  if (bytes >= 1024 ** 2) return `${formatSize.format(bytes / 1024 ** 2)} МБ`;
  if (bytes >= 1024) return `${formatSize.format(bytes / 1024)} КБ`;
  return `${formatSize.format(bytes)} Б`;
};

export const PersonFiles = ({
  personId,
  organizationId,
  revision,
  canUpload,
  onUpload,
  onOpen,
}: {
  personId: string;
  organizationId: number;
  revision: number;
  canUpload: boolean;
  onUpload: (category: FileCategory) => void;
  onOpen: (file: PersonFile) => void;
}) => {
  const [filter, setFilter] = useState<keyof typeof filters>('all');
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{
    revision: number;
    attempt: number;
    files: PersonFile[] | 'error';
  }>();
  const files =
    result?.revision === revision && result.attempt === attempt
      ? result.files
      : undefined;

  useEffect(() => {
    const request = new AbortController();
    void getPersonFiles(personId, organizationId, request.signal).then(
      (files) => {
        if (!request.signal.aborted) setResult({ revision, attempt, files });
      },
      () => {
        if (!request.signal.aborted)
          setResult({ revision, attempt, files: 'error' });
      },
    );
    return () => request.abort();
  }, [personId, organizationId, revision, attempt]);

  const visible = Array.isArray(files)
    ? files.filter((file) => filter === 'all' || file.category === filter)
    : [];

  return (
    <section className={styles.files} aria-labelledby="person-files-title">
      <div className={styles.files__heading}>
        <Typography
          component="h2"
          variant="h2"
          id="person-files-title"
          className={styles.files__title}
        >
          Файлы подопечного
        </Typography>
        <Button
          className={styles.files__primary}
          disabled={!canUpload}
          onClick={() => onUpload(filter === 'all' ? 'other' : filter)}
        >
          <img
            className={styles['files__action-icon']}
            src={uploadUrl}
            alt=""
          />
          <Typography
            component="span"
            variant="inherit"
            className={styles.files__label}
          >
            Загрузить файлы
          </Typography>
        </Button>
      </div>
      <Typography variant="inherit" className={styles.files__text}>
        Прикрепляйте файлы к карточке подопечного. До 20 МБ на файл.
      </Typography>
      <div
        role="group"
        aria-label="Категории файлов"
        className={styles.files__filters}
      >
        {(Object.keys(filters) as (keyof typeof filters)[]).map((value) => (
          <Button
            key={value}
            variant="ghost"
            size="none"
            className={styles.files__filter}
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
          >
            <Typography
              component="span"
              variant="inherit"
              className={styles.files__label}
            >
              {filters[value]}
            </Typography>
          </Button>
        ))}
      </div>
      {!files && (
        <Typography
          role="status"
          variant="inherit"
          className={styles.files__text}
        >
          Загружаем файлы…
        </Typography>
      )}
      {files === 'error' && (
        <div className={styles.files__feedback}>
          <Typography
            role="alert"
            variant="inherit"
            className={styles.files__text}
          >
            Не удалось загрузить список файлов.
          </Typography>
          <Button
            variant="outline"
            className={styles.files__button}
            onClick={() => setAttempt((value) => value + 1)}
          >
            <Typography
              component="span"
              variant="inherit"
              className={styles.files__label}
            >
              Повторить
            </Typography>
          </Button>
        </div>
      )}
      {Array.isArray(files) &&
        (visible.length ? (
          <ul className={styles.files__list}>
            {visible.map((file) => (
              <li key={file.id} className={styles.files__item}>
                <Button
                  variant="ghost"
                  size="none"
                  className={styles.files__row}
                  onClick={() => onOpen(file)}
                >
                  <span className={styles.files__tile}>
                    <img className={styles.files__icon} src={fileUrl} alt="" />
                  </span>
                  <span className={styles.files__copy}>
                    <Typography
                      component="span"
                      variant="inherit"
                      className={styles.files__name}
                    >
                      {file.name}
                    </Typography>
                    <Typography
                      component="span"
                      variant="inherit"
                      className={styles.files__text}
                    >
                      {categories[file.category] ?? categories.other} ·{' '}
                      {fileSize(file.sizeBytes)}
                    </Typography>
                  </span>
                  <Typography
                    component="time"
                    dateTime={file.uploadedAt}
                    variant="inherit"
                    className={styles.files__date}
                  >
                    {displayDate(file.uploadedAt)}
                  </Typography>
                  <img
                    className={styles.files__chevron}
                    src={chevronUrl}
                    alt=""
                  />
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <div className={styles.files__empty}>
            <img className={styles.files__icon} src={fileUrl} alt="" />
            <Typography
              component="h3"
              variant="h3"
              className={styles.files__name}
            >
              Файлов пока нет
            </Typography>
            <Typography variant="inherit" className={styles.files__text}>
              {filter === 'all'
                ? 'Добавьте файл, чтобы он появился в карточке.'
                : 'В этой категории пока нет файлов.'}
            </Typography>
          </div>
        ))}
    </section>
  );
};

export const PersonFilesUpload = ({
  card,
  organizationId,
  category,
  onBusyChange,
  onRefresh,
  onSaved,
}: {
  card: PersonOverview['card'];
  organizationId: number;
  category: FileCategory;
  onBusyChange: (busy: boolean) => void;
  onRefresh: (overview: PersonOverview) => void;
  onSaved: (files: PersonFile[]) => void;
}) => {
  const [files, setFiles] = useState<DraftAttachment[]>([]);
  const [fileError, setFileError] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<'upload' | 'refresh'>();
  const [conflict, setConflict] = useState(false);
  const request = useRef<AbortController>(null);
  const attempt = useRef<{
    files: DraftAttachment[];
    version: number;
    key: string;
  }>(null);
  useEffect(() => () => request.current?.abort(), []);

  const addFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const next = new Map(files.map((item) => [attachmentId(item.file), item]));
    for (const file of Array.from(event.currentTarget.files ?? [])) {
      const id = attachmentId(file);
      if (!next.has(id)) next.set(id, { file, category });
    }
    event.currentTarget.value = '';
    const attachments = [...next.values()];
    const reason = reasonForFiles(attachments);
    setFileError(reason ?? '');
    if (!reason) {
      setFiles(attachments);
      if (!conflict) setError('');
    }
  };

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!files.length || conflict || request.current) return;
    if (
      attempt.current?.files !== files ||
      attempt.current.version !== card.version
    ) {
      attempt.current = {
        files,
        version: card.version,
        key: crypto.randomUUID(),
      };
    }
    const controller = new AbortController();
    request.current = controller;
    setBusy('upload');
    onBusyChange(true);
    setError('');
    try {
      const uploaded = await addPersonFiles(
        card,
        organizationId,
        files,
        attempt.current.key,
        controller.signal,
      );
      if (!controller.signal.aborted) onSaved(uploaded);
    } catch (reason) {
      if (controller.signal.aborted) return;
      const status = isAxiosError(reason) ? reason.response?.status : undefined;
      setConflict(status === 412);
      setError(
        status === 412
          ? 'Карточку изменили. Обновите её перед загрузкой. Выбранные файлы сохранятся.'
          : status === 403
            ? 'У вас нет права загружать файлы в эту карточку.'
            : status === 413
              ? 'Превышен допустимый размер файла или всей загрузки.'
              : status === 415 || status === 422
                ? 'Сервер отклонил файлы. Проверьте формат и содержимое.'
                : 'Не удалось загрузить файлы. Попробуйте ещё раз.',
      );
    } finally {
      request.current = null;
      if (!controller.signal.aborted) {
        setBusy(undefined);
        onBusyChange(false);
      }
    }
  };

  const refresh = async () => {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setBusy('refresh');
    onBusyChange(true);
    try {
      const data = await getPersonOverview(
        card.id,
        organizationId,
        controller.signal,
      );
      if (!controller.signal.aborted) {
        onRefresh(data);
        setError('');
        setConflict(false);
      }
    } catch {
      if (!controller.signal.aborted)
        setError('Не удалось обновить карточку. Попробуйте ещё раз.');
    } finally {
      request.current = null;
      if (!controller.signal.aborted) {
        setBusy(undefined);
        onBusyChange(false);
      }
    }
  };

  return (
    <form
      className={styles.files__panel}
      onSubmit={(event) => void submit(event)}
    >
      <Typography variant="inherit" className={styles.files__text}>
        До 20 файлов за раз, до 20 МБ на файл. Общий размер должен быть меньше
        60 МБ.
      </Typography>
      <Input
        type="file"
        label="Выбрать файлы"
        multiple
        className={styles.files__input}
        disabled={Boolean(busy)}
        error={fileError || undefined}
        onChange={addFiles}
      />
      {files.length > 0 && (
        <ul className={styles.files__queue}>
          {files.map((item, index) => (
            <li
              key={attachmentId(item.file)}
              className={styles.files__attachment}
            >
              <div className={styles.files__copy}>
                <Typography variant="inherit" className={styles.files__name}>
                  {item.file.name}
                </Typography>
                <Typography variant="inherit" className={styles.files__text}>
                  {fileSize(item.file.size)}
                </Typography>
              </div>
              <select
                className={styles.files__select}
                aria-label={`Категория файла ${item.file.name}`}
                value={item.category}
                disabled={Boolean(busy)}
                onChange={(event) => {
                  const value = event.target.value as FileCategory;
                  setFiles((current) =>
                    current.map((attachment, position) =>
                      position === index
                        ? { ...attachment, category: value }
                        : attachment,
                    ),
                  );
                }}
              >
                {Object.entries(categories).map(([value, name]) => (
                  <option key={value} value={value}>
                    {name}
                  </option>
                ))}
              </select>
              <Button
                variant="ghost"
                className={styles.files__button}
                aria-label={`Убрать файл ${item.file.name}`}
                disabled={Boolean(busy)}
                onClick={() => {
                  setFiles((current) =>
                    current.filter(({ file }) => file !== item.file),
                  );
                  setFileError('');
                  if (!conflict) setError('');
                }}
              >
                <Typography
                  component="span"
                  variant="inherit"
                  className={styles.files__label}
                >
                  Убрать
                </Typography>
              </Button>
            </li>
          ))}
        </ul>
      )}
      {error && (
        <Typography
          role="alert"
          variant="inherit"
          className={styles.files__text}
        >
          {error}
        </Typography>
      )}
      {conflict && (
        <Button
          variant="outline"
          className={styles.files__button}
          disabled={Boolean(busy)}
          onClick={() => void refresh()}
        >
          <Typography
            component="span"
            variant="inherit"
            className={styles.files__label}
          >
            {busy === 'refresh' ? 'Обновляем карточку…' : 'Обновить карточку'}
          </Typography>
        </Button>
      )}
      <Button
        type="submit"
        className={styles.files__primary}
        disabled={Boolean(busy) || !files.length || conflict}
      >
        <Typography
          component="span"
          variant="inherit"
          className={styles.files__label}
        >
          {busy === 'upload' ? 'Загружаем…' : 'Загрузить файлы'}
        </Typography>
      </Button>
    </form>
  );
};

const inlineFormats = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'application/pdf',
]);
const textLimit = 32 * 1024;

type Preview =
  | { kind: 'pdf' | 'image'; url: string; blob: Blob }
  | { kind: 'text'; text: string; truncated: boolean; blob: Blob }
  | { kind: 'unsupported'; blob?: Blob }
  | { kind: 'error' };

export const PersonFilePreview = ({
  file,
  personId,
  organizationId,
}: {
  file: PersonFile;
  personId: string;
  organizationId: number;
}) => {
  const hasPreview = inlineFormats.has(file.mime) || file.mime === 'text/plain';
  const [preview, setPreview] = useState<Preview>();
  const [attempt, setAttempt] = useState(0);
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState('');
  const [imageError, setImageError] = useState(false);
  const pendingDownload = useRef<AbortController>(null);
  useEffect(() => () => pendingDownload.current?.abort(), []);

  useEffect(() => {
    if (!hasPreview) return;
    const controller = new AbortController();
    let url: string | undefined;
    const load = async () => {
      const blob = await getPersonFile(
        personId,
        file.id,
        organizationId,
        controller.signal,
        inlineFormats.has(file.mime),
      );
      if (controller.signal.aborted) return;
      if (file.mime === 'text/plain') {
        const text = await blob.slice(0, textLimit).text();
        if (!controller.signal.aborted) {
          setPreview({
            kind: 'text',
            text,
            truncated: blob.size > textLimit,
            blob,
          });
        }
      } else if (blob.type === file.mime && inlineFormats.has(blob.type)) {
        url = URL.createObjectURL(blob);
        setPreview({
          kind: blob.type === 'application/pdf' ? 'pdf' : 'image',
          url,
          blob,
        });
      } else {
        setPreview({ kind: 'unsupported', blob });
      }
    };
    void load().catch(() => {
      if (!controller.signal.aborted) setPreview({ kind: 'error' });
    });
    return () => {
      controller.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [personId, file.id, file.mime, organizationId, hasPreview, attempt]);

  const download = async () => {
    if (pendingDownload.current) return;
    const controller = new AbortController();
    pendingDownload.current = controller;
    setDownloading(true);
    setDownloadError('');
    try {
      const cached = preview && 'blob' in preview ? preview.blob : undefined;
      const blob =
        cached ??
        (await getPersonFile(
          personId,
          file.id,
          organizationId,
          controller.signal,
        ));
      if (controller.signal.aborted) return;
      const url = URL.createObjectURL(
        new Blob([blob], { type: 'application/octet-stream' }),
      );
      const link = document.createElement('a');
      link.href = url;
      link.download = file.name;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
    } catch (reason) {
      if (controller.signal.aborted) return;
      const status = isAxiosError(reason) ? reason.response?.status : undefined;
      setDownloadError(
        status === 403
          ? 'У вас нет доступа к файлу.'
          : status === 404
            ? 'Файл недоступен.'
            : 'Не удалось скачать файл. Попробуйте ещё раз.',
      );
    } finally {
      pendingDownload.current = null;
      if (!controller.signal.aborted) setDownloading(false);
    }
  };

  return (
    <div className={styles.files__panel}>
      <div className={styles.files__copy}>
        <Typography component="h3" variant="h2" className={styles.files__title}>
          {file.name}
        </Typography>
        <Typography variant="inherit" className={styles.files__text}>
          {categories[file.category] ?? categories.other} ·{' '}
          {fileSize(file.sizeBytes)} · {displayDate(file.uploadedAt)}
        </Typography>
      </div>
      {hasPreview && !preview && (
        <Typography
          role="status"
          variant="inherit"
          className={styles.files__text}
        >
          Загружаем предпросмотр…
        </Typography>
      )}
      {preview?.kind === 'image' && !imageError && (
        <img
          src={preview.url}
          alt={file.name}
          className={styles.files__image}
          onError={() => setImageError(true)}
        />
      )}
      {preview?.kind === 'pdf' && (
        <iframe
          src={preview.url}
          title={`Предпросмотр PDF: ${file.name}`}
          className={styles.files__pdf}
        />
      )}
      {preview?.kind === 'text' && (
        <>
          <Typography
            component="pre"
            variant="inherit"
            className={styles['files__preview-text']}
          >
            {preview.text}
          </Typography>
          {preview.truncated && (
            <Typography variant="inherit" className={styles.files__text}>
              Показано начало файла. Скачайте его, чтобы прочитать целиком.
            </Typography>
          )}
        </>
      )}
      {(!hasPreview || preview?.kind === 'unsupported' || imageError) && (
        <div className={styles.files__empty}>
          <img className={styles.files__icon} src={fileUrl} alt="" />
          <Typography variant="inherit" className={styles.files__name}>
            Предпросмотр недоступен
          </Typography>
          <Typography variant="inherit" className={styles.files__text}>
            Скачайте файл, чтобы открыть его.
          </Typography>
        </div>
      )}
      {preview?.kind === 'error' && (
        <div className={styles.files__feedback}>
          <Typography
            role="alert"
            variant="inherit"
            className={styles.files__text}
          >
            Не удалось загрузить предпросмотр.
          </Typography>
          <Button
            variant="outline"
            className={styles.files__button}
            onClick={() => {
              setPreview(undefined);
              setAttempt((value) => value + 1);
            }}
          >
            <Typography
              component="span"
              variant="inherit"
              className={styles.files__label}
            >
              Повторить
            </Typography>
          </Button>
        </div>
      )}
      <Button
        className={styles.files__primary}
        disabled={downloading}
        onClick={() => void download()}
      >
        <Typography
          component="span"
          variant="inherit"
          className={styles.files__label}
        >
          {downloading ? 'Скачиваем…' : 'Скачать файл'}
        </Typography>
      </Button>
      {downloadError && (
        <Typography
          role="alert"
          variant="inherit"
          className={styles.files__text}
        >
          {downloadError}
        </Typography>
      )}
    </div>
  );
};
