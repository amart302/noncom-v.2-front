import { useState } from 'react';

import { Button, Input, NoticeToast, Typography } from '@/shared/ui';

import type { News, NewsChoice } from '../api/news-api';
import { useNewsOptions } from '../model/use-news-options';
import styles from './news.module.scss';

const ChoiceInput = ({
  label,
  name,
  choices = [],
  selected,
  fallback,
  disabled,
}: {
  label: string;
  name: string;
  choices?: NewsChoice[];
  selected?: number;
  fallback?: string;
  disabled: boolean;
}) => {
  const [value, setValue] = useState(String(selected ?? ''));
  return (
    <Input
      as="select"
      name={name}
      label={label}
      value={value}
      onChange={(event) => setValue(event.target.value)}
      disabled={disabled}
      className={styles.news__input}
    >
      <option className={styles.news__option} value="">
        Не выбрано
      </option>
      {value && !choices.some(({ id }) => String(id) === value) ? (
        <option className={styles.news__option} value={value}>
          {fallback || `${label} №${value}`}
        </option>
      ) : null}
      {choices.map(({ id, title }) => (
        <option className={styles.news__option} key={id} value={id}>
          {title}
        </option>
      ))}
    </Input>
  );
};

export const NewsEditorSettings = ({
  organizationId,
  item,
  pending,
}: {
  organizationId: number;
  item?: News;
  pending: boolean;
}) => {
  const { options, retry } = useNewsOptions(organizationId);
  const vkTargets = new Map(
    (options?.repost?.vk ?? []).map(({ value, title }) => [value, title]),
  );
  const savedVK = item?.vk_targets ?? [];
  for (const value of savedVK) {
    if (!vkTargets.has(value))
      vkTargets.set(
        value,
        value === 'wall' ? 'Стена VK' : `Сообщество VK №${value}`,
      );
  }
  const partners = new Map(
    (options?.partners ?? []).map(({ partner_id, title }) => [
      partner_id,
      title || `Организация №${partner_id}`,
    ]),
  );
  const invited = new Set<number>();
  for (const partner of item?.partners ?? []) {
    const id = typeof partner === 'number' ? partner : partner.partner_id;
    invited.add(id);
    if (!partners.has(id))
      partners.set(
        id,
        (typeof partner === 'number' ? '' : partner.title) ||
          `Организация №${id}`,
      );
  }

  return (
    <>
      <div className={styles['news__catalog-fields']}>
        <ChoiceInput
          label="Категория"
          name="category"
          choices={options?.categories}
          selected={item?.cat_id}
          disabled={pending}
        />
        <ChoiceInput
          label="Проект"
          name="project"
          choices={options?.projects}
          selected={item?.project_id}
          fallback={
            item?.tags?.find(({ route_name }) => route_name === 'project')
              ?.value
          }
          disabled={pending}
        />
      </div>
      {!options && (
        <Typography
          role="status"
          variant="inherit"
          className={styles.news__hint}
        >
          Загружаем справочники…
        </Typography>
      )}
      {options?.incomplete && (
        <>
          <NoticeToast message="Не удалось загрузить часть настроек новости." />
          <Button
            variant="outline"
            className={styles['news__secondary-action']}
            onClick={retry}
            disabled={pending}
          >
            <Typography
              component="span"
              variant="inherit"
              className={styles['news__action-label']}
            >
              Повторить загрузку справочников
            </Typography>
          </Button>
        </>
      )}
      <details className={styles['news__publication-settings']}>
        <summary className={styles['news__settings-summary']}>
          <Typography
            component="span"
            variant="inherit"
            className={styles['news__action-label']}
          >
            Настройки публикации
          </Typography>
        </summary>
        <div className={styles['news__settings-content']}>
          <div className={styles['news__catalog-fields']}>
            {item && (
              <Input
                as="select"
                name="publication-status"
                label="Статус публикации"
                defaultValue={item.status}
                disabled={pending}
                className={styles.news__input}
              >
                <option className={styles.news__option} value="draft">
                  Черновик
                </option>
                <option className={styles.news__option} value="published">
                  Опубликована или запланирована
                </option>
              </Input>
            )}
            <Input
              type="date"
              name="planned-date"
              label="Дата публикации (МСК)"
              defaultValue={item?.planned_date || undefined}
              disabled={pending}
              aria-describedby="news-schedule-hint"
              className={styles.news__input}
            />
          </div>
          <Typography
            id="news-schedule-hint"
            variant="inherit"
            className={styles.news__hint}
          >
            Если указать будущую дату, новость появится в начале этого дня по
            Москве. Пустое поле означает публикацию без ожидания.
          </Typography>
          <Input
            name="on-main-page"
            type="checkbox"
            label="Показывать на главной"
            defaultChecked={item?.on_main_page}
            disabled={pending}
          />
          <fieldset className={styles['news__settings-group']}>
            <Typography
              component="legend"
              variant="inherit"
              className={styles['news__settings-legend']}
            >
              Репосты
            </Typography>
            <div className={styles['news__settings-options']}>
              {Array.from(vkTargets, ([value, title]) => (
                <Input
                  key={value}
                  type="checkbox"
                  name="vk-target"
                  value={value}
                  label={`VK · ${title}`}
                  defaultChecked={savedVK.includes(value)}
                  disabled={pending}
                />
              ))}
              {(options?.repost?.telegram || item?.tg_repost) && (
                <Input
                  type="checkbox"
                  name="telegram-repost"
                  label={`Telegram · ${options?.repost?.telegram?.title || 'канал'}`}
                  defaultChecked={item?.tg_repost}
                  disabled={pending}
                />
              )}
              {options?.repost &&
                !vkTargets.size &&
                !options.repost.telegram &&
                !item?.tg_repost && (
                  <Typography variant="inherit" className={styles.news__hint}>
                    У фонда нет подключённых направлений репоста.
                  </Typography>
                )}
            </div>
          </fieldset>
          <fieldset className={styles['news__settings-group']}>
            <Typography
              component="legend"
              variant="inherit"
              className={styles['news__settings-legend']}
            >
              Партнёры
            </Typography>
            <div className={styles['news__settings-options']}>
              {Array.from(partners, ([id, title]) => (
                <Input
                  key={id}
                  type="checkbox"
                  name="news-partner"
                  value={id}
                  label={
                    invited.has(id)
                      ? `${title} · приглашение отправлено`
                      : title
                  }
                  defaultChecked={invited.has(id)}
                  disabled={pending || invited.has(id)}
                />
              ))}
              {options?.partners && !partners.size && (
                <Typography variant="inherit" className={styles.news__hint}>
                  У фонда нет подтверждённых партнёров.
                </Typography>
              )}
            </div>
          </fieldset>
        </div>
      </details>
    </>
  );
};
