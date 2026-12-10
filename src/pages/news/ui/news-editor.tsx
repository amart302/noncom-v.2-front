import { isAxiosError } from 'axios';
import {
  type ChangeEvent,
  type FormEvent,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Link, useNavigate } from 'react-router';
import { toast } from 'sonner';

import { Button, Input, NoticeToast, Typography } from '@/shared/ui';

import {
  createNews,
  discardNewsFile,
  getNewsHref,
  getNewsStatus,
  maxNewsFileSize,
  type NewsDocument,
  type NewsMedia,
  type NewsPhoto,
  updateNews,
  uploadNewsFile,
} from '../api/news-api';
import {
  getNewsAttachmentName,
  readNewsAttachment,
} from '../model/news-attachments';
import styles from './news.module.scss';
import { NewsCover } from './news-cover';
import { NewsEditorSettings } from './news-editor-settings';

const coverFormats = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

const validateCover = (file: File) => {
  if (file.size === 0) return 'Выберите непустое изображение.';
  if (file.size > maxNewsFileSize)
    return 'Размер обложки должен быть до 32 МБ.';
  const supported = file.type
    ? coverFormats.includes(file.type)
    : /\.(jpe?g|png|webp|gif)$/i.test(file.name);
  return supported
    ? ''
    : 'Выберите изображение в формате JPG, PNG, WebP или GIF.';
};

const discardFile = (photo: NewsPhoto | undefined) => {
  if (photo) void discardNewsFile(photo).catch(() => undefined);
};

const clearUploadedAttachments = (files: Map<File, NewsPhoto>) => {
  for (const file of files.values()) discardFile(file);
  files.clear();
};

const fileKey = (file: File) =>
  JSON.stringify([file.name, file.size, file.lastModified]);

export const NewsEditor = ({
  organizationId,
  editing,
}: {
  organizationId?: number;
  editing?: NewsDocument & { etag: string };
}) => {
  const item = editing?.item;
  const backHref = item ? getNewsHref(item) : '/#news';
  const navigate = useNavigate();
  const mounted = useRef(false);
  const submitting = useRef(false);
  const coverInput = useRef<HTMLInputElement>(null);
  const uploaded = useRef<NewsPhoto>(undefined);
  const uploadedAttachments = useRef(new Map<File, NewsPhoto>());
  const [attachments, setAttachments] = useState<File[]>([]);
  const [savedAttachments, setSavedAttachments] = useState<NewsMedia>(
    () => item?.media ?? [],
  );
  const [pending, setPending] = useState(false);
  const [titleError, setTitleError] = useState('');
  const [error, setError] = useState('');
  const [cover, setCover] = useState<File>();
  const [coverRemoved, setCoverRemoved] = useState(false);
  const originalPhoto = coverRemoved ? null : item?.photo;
  const [conflicted, setConflicted] = useState(false);
  const [previewUrl, setPreviewUrl] = useState('');
  const [uploadError, setUploadError] = useState('');
  const coverValidation = cover ? validateCover(cover) : '';

  useEffect(() => {
    mounted.current = true;
    const stagedAttachments = uploadedAttachments.current;
    return () => {
      mounted.current = false;
      if (!submitting.current) {
        discardFile(uploaded.current);
        uploaded.current = undefined;
        clearUploadedAttachments(stagedAttachments);
      }
    };
  }, []);

  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    },
    [previewUrl],
  );

  const selectCover = (file: File | undefined) => {
    discardFile(uploaded.current);
    uploaded.current = undefined;
    setCover(file);
    setUploadError('');
    setPreviewUrl(
      file && !validateCover(file) ? URL.createObjectURL(file) : '',
    );
  };

  const handleCoverChange = (event: ChangeEvent<HTMLInputElement>) => {
    selectCover(event.currentTarget.files?.[0]);
  };

  const removeCover = () => {
    selectCover(undefined);
    if (!cover) setCoverRemoved(true);
    if (coverInput.current) {
      coverInput.current.value = '';
      coverInput.current.focus();
    }
  };

  const addAttachments = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = '';
    const valid = files.filter(
      ({ size }) => size > 0 && size <= maxNewsFileSize,
    );
    setAttachments((current) =>
      Array.from(
        new Map(
          [...valid, ...current].map((file) => [fileKey(file), file]),
        ).values(),
      ),
    );
    setUploadError(
      valid.length < files.length
        ? 'Пустые файлы и файлы больше 32 МБ не добавлены.'
        : '',
    );
  };

  const removeAttachment = (file: File) => {
    discardFile(uploadedAttachments.current.get(file));
    uploadedAttachments.current.delete(file);
    setAttachments((current) => current.filter((entry) => entry !== file));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!organizationId || submitting.current || conflicted) return;
    if (coverValidation) {
      coverInput.current?.focus();
      return;
    }

    const data = new FormData(event.currentTarget);
    const readField = (name: string) => {
      const value = data.get(name);
      return typeof value === 'string' ? value.trim() : '';
    };
    const title = readField('title');
    if (Array.from(title).length < 10) {
      setTitleError('Введите не менее 10 символов.');
      event.currentTarget
        .querySelector<HTMLInputElement>('input[name="title"]')
        ?.focus();
      return;
    }

    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const publish = submitter?.getAttribute('value') === 'publish';
    const plannedDate = readField('planned-date');
    const publicationStatus = readField('publication-status');
    const changePublication = Boolean(
      item &&
      (publicationStatus !== item.status ||
        plannedDate !== (item.planned_date || '')),
    );
    const partners = data.getAll('news-partner').map(Number);
    const vkTargets = data
      .getAll('vk-target')
      .filter((value): value is string => typeof value === 'string');
    if (partners.length > 100 || vkTargets.length > 100) {
      setError('Выберите не более 100 партнёров и 100 направлений VK.');
      return;
    }
    const needsUpload = Boolean(cover && !uploaded.current);
    let uploadingAttachment: File | undefined;
    submitting.current = true;
    setPending(true);
    setError('');
    setUploadError('');
    try {
      if (cover && needsUpload) {
        uploaded.current = await uploadNewsFile(
          organizationId,
          cover,
          '/files/photos',
        );
      }
      if (!mounted.current) return;
      if (uploaded.current && uploaded.current.type !== 'image') {
        discardFile(uploaded.current);
        uploaded.current = undefined;
        setUploadError(
          'Сервер не распознал изображение. Выберите другой файл.',
        );
        return;
      }

      const newAttachments: NewsPhoto[] = [];
      for (const file of attachments) {
        uploadingAttachment = file;
        const descriptor =
          uploadedAttachments.current.get(file) ??
          (await uploadNewsFile(organizationId, file, '/files/media'));
        uploadedAttachments.current.set(file, descriptor);
        if (!mounted.current) return;
        newAttachments.push(descriptor);
      }
      uploadingAttachment = undefined;

      const content = {
        title,
        preview: readField('preview'),
        text: readField('text'),
        photo: uploaded.current ?? originalPhoto,
        cat_id: Number(readField('category')),
        project_id: Number(readField('project')),
        media: [...savedAttachments, ...newAttachments],
        on_main_page: data.has('on-main-page'),
        planned_date: (editing ? changePublication : Boolean(plannedDate))
          ? plannedDate
          : undefined,
        vk_targets: vkTargets,
        tg_repost: data.has('telegram-repost'),
        partners: partners.length ? partners : undefined,
      };
      const saved = editing
        ? await updateNews(editing, {
            ...content,
            is_public: changePublication
              ? publicationStatus === 'published'
              : undefined,
          })
        : await createNews({
            ...content,
            organization_id: organizationId,
            is_public: publish,
          });

      uploaded.current = undefined;
      uploadedAttachments.current.clear();
      if (!mounted.current) return;
      toast.success(
        editing
          ? 'Изменения сохранены.'
          : publish
            ? getNewsStatus(saved) === 'Запланировано'
              ? 'Публикация запланирована.'
              : 'Новость опубликована.'
            : 'Черновик сохранён.',
      );
      void navigate(getNewsHref(saved), { replace: true });
    } catch (error) {
      if (!mounted.current) return;
      const status = isAxiosError(error) ? error.response?.status : undefined;
      if (uploadingAttachment && status !== 403) {
        setUploadError(
          `Не удалось загрузить вложение «${uploadingAttachment.name}». Проверьте файл и попробуйте ещё раз.`,
        );
        return;
      }
      if (needsUpload && !uploaded.current && status !== 403) {
        setUploadError(
          status === 413
            ? 'Размер обложки должен быть до 32 МБ.'
            : status === 422
              ? 'Не удалось обработать изображение. Выберите другой файл.'
              : 'Не удалось загрузить обложку. Попробуйте ещё раз.',
        );
        coverInput.current?.focus();
        return;
      }
      if (editing && status === 412) {
        setConflicted(true);
        setError(
          'Новость уже изменили. Введённые правки остались в форме. Перед повторным редактированием откройте актуальную версию новости.',
        );
        return;
      }
      if (
        isAxiosError<{ code?: string }>(error) &&
        error.response?.data?.code === 'partner_site_missing'
      ) {
        setError(
          'У выбранного партнёра нет действующего сайта для публикации. Проверьте список партнёров.',
        );
        return;
      }
      setError(
        editing && (status === 403 || status === 404)
          ? 'Новость удалена или у вас больше нет права её редактировать.'
          : status === 403
            ? 'У вас нет права добавлять новости этой организации.'
            : status === 422
              ? 'Сервер отклонил данные. Проверьте поля и попробуйте ещё раз.'
              : 'Не удалось сохранить новость. Попробуйте ещё раз.',
      );
    } finally {
      submitting.current = false;
      if (mounted.current) {
        setPending(false);
      } else {
        discardFile(uploaded.current);
        uploaded.current = undefined;
        clearUploadedAttachments(uploadedAttachments.current);
      }
    }
  };

  return (
    <section className={`${styles.news} ${styles['news--editor']} route-enter`}>
      <Typography
        component={Link}
        to={backHref}
        variant="inherit"
        className={styles.news__back}
      >
        {editing ? '← К новости' : '← К новостям'}
      </Typography>
      <Typography component="h1" variant="h1" className={styles.news__title}>
        {editing ? 'Редактировать новость' : 'Добавить новость'}
      </Typography>

      {organizationId ? (
        <form
          className={styles.news__form}
          onSubmit={(event) => void handleSubmit(event)}
        >
          <div className={styles.news__field}>
            <Input
              name="title"
              defaultValue={item?.title}
              label="Заголовок"
              placeholder="Название новости"
              required
              maxLength={255}
              aria-describedby="news-title-hint"
              className={styles.news__input}
              error={titleError}
              onChange={() => setTitleError('')}
              disabled={pending}
            />
            <Typography
              id="news-title-hint"
              variant="inherit"
              className={styles.news__hint}
            >
              От 10 до 255 символов.
            </Typography>
          </div>
          <div className={styles.news__field}>
            <Input
              ref={coverInput}
              type="file"
              name="cover"
              label="Обложка"
              accept={coverFormats.join(',')}
              aria-describedby="news-cover-hint"
              className={`${styles.news__input} ${styles['news__file-input']}`}
              onChange={handleCoverChange}
              disabled={pending}
              error={coverValidation}
            />
            <NoticeToast message={uploadError} />
            <Typography
              id="news-cover-hint"
              variant="inherit"
              className={styles.news__hint}
            >
              Необязательно. JPG, PNG, WebP или GIF до 32 МБ.
            </Typography>
            {previewUrl && (
              <img
                src={previewUrl}
                className={styles['news__cover-preview']}
                alt="Предпросмотр обложки"
              />
            )}
            {!cover && originalPhoto && (
              <NewsCover
                source={
                  originalPhoto.medium ||
                  originalPhoto.small ||
                  originalPhoto.original
                }
                className={styles['news__cover-preview']}
                alt="Текущая обложка"
              />
            )}
            {(cover || originalPhoto) && (
              <Button
                variant="outline"
                className={styles['news__secondary-action']}
                onClick={removeCover}
                disabled={pending}
              >
                <Typography
                  component="span"
                  variant="inherit"
                  className={styles['news__action-label']}
                >
                  {cover && originalPhoto
                    ? 'Отменить замену'
                    : 'Убрать обложку'}
                </Typography>
              </Button>
            )}
          </div>
          <div className={styles.news__field}>
            <Input
              as="textarea"
              name="preview"
              defaultValue={item?.preview}
              label="Краткое описание"
              rows={3}
              maxLength={2000}
              aria-describedby="news-preview-hint"
              className={styles.news__input}
              disabled={pending}
            />
            <Typography
              id="news-preview-hint"
              variant="inherit"
              className={styles.news__hint}
            >
              Появится в карточке в ленте.
            </Typography>
          </div>
          <Input
            as="textarea"
            name="text"
            defaultValue={item?.text}
            label="Текст новости"
            rows={8}
            className={styles.news__input}
            disabled={pending}
          />
          <div className={styles.news__field}>
            <Input
              type="file"
              multiple
              label="Вложения"
              onChange={addAttachments}
              disabled={pending}
              aria-describedby="news-attachments-hint"
              className={`${styles.news__input} ${styles['news__file-input']}`}
            />
            <Typography
              id="news-attachments-hint"
              variant="inherit"
              className={styles.news__hint}
            >
              Можно выбрать несколько файлов. До 32 МБ на файл.
            </Typography>
            {(savedAttachments.length > 0 || attachments.length > 0) && (
              <ul className={styles['news__attachment-list']}>
                {savedAttachments.map((entry, index) => {
                  const name = getNewsAttachmentName(
                    readNewsAttachment(entry),
                    index,
                  );
                  return (
                    <li key={index} className={styles['news__attachment-row']}>
                      <Typography
                        component="span"
                        variant="inherit"
                        className={styles['news__attachment-name']}
                      >
                        {name}
                      </Typography>
                      <Button
                        variant="outline"
                        className={styles['news__secondary-action']}
                        aria-label={`Убрать: ${name}`}
                        onClick={() =>
                          setSavedAttachments((current) =>
                            current.filter((_, position) => position !== index),
                          )
                        }
                        disabled={pending}
                      >
                        <Typography
                          component="span"
                          variant="inherit"
                          className={styles['news__action-label']}
                        >
                          Убрать
                        </Typography>
                      </Button>
                    </li>
                  );
                })}
                {attachments.map((file) => (
                  <li
                    key={fileKey(file)}
                    className={styles['news__attachment-row']}
                  >
                    <Typography
                      component="span"
                      variant="inherit"
                      className={styles['news__attachment-name']}
                    >
                      {file.name}
                    </Typography>
                    <Button
                      variant="outline"
                      className={styles['news__secondary-action']}
                      aria-label={`Убрать: ${file.name}`}
                      onClick={() => removeAttachment(file)}
                      disabled={pending}
                    >
                      <Typography
                        component="span"
                        variant="inherit"
                        className={styles['news__action-label']}
                      >
                        Убрать
                      </Typography>
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <NewsEditorSettings
            organizationId={organizationId}
            item={item}
            pending={pending}
          />
          {error && <NoticeToast message={error} />}
          {pending && (
            <Typography role="status" className={styles.news__hint}>
              Сохраняем новость…
            </Typography>
          )}
          <div className={styles.news__actions}>
            {!editing && (
              <Button
                type="submit"
                value="draft"
                variant="outline"
                className={styles['news__secondary-action']}
                disabled={pending}
              >
                <Typography
                  component="span"
                  variant="inherit"
                  className={styles['news__action-label']}
                >
                  Сохранить черновик
                </Typography>
              </Button>
            )}
            <Button
              type="submit"
              value={editing ? 'save' : 'publish'}
              variant="ghost"
              className={styles['news__primary-action']}
              disabled={pending || conflicted}
            >
              <Typography
                component="span"
                variant="inherit"
                className={styles['news__action-label']}
              >
                {editing ? 'Сохранить изменения' : 'Опубликовать'}
              </Typography>
            </Button>
          </div>
        </form>
      ) : (
        <Typography className={styles.news__message}>
          Добавлять новости могут пользователи, привязанные к организации.
        </Typography>
      )}
    </section>
  );
};
