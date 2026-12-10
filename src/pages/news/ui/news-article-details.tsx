import { useEffect, useState } from 'react';

import { Typography } from '@/shared/ui';

import { getNewsChoices, type News, type NewsChoice } from '../api/news-api';
import styles from './news.module.scss';

export const NewsArticleDetails = ({ item }: { item: News }) => {
  const [categories, setCategories] = useState<NewsChoice[]>();
  const categoryId = item.cat_id;

  useEffect(() => {
    if (!categoryId) return;
    const controller = new AbortController();
    void getNewsChoices('categories', controller.signal)
      .then((choices) => {
        if (!controller.signal.aborted) setCategories(choices);
      })
      .catch(() => undefined);
    return () => controller.abort();
  }, [categoryId]);

  const project = item.tags?.find(
    ({ route_name }) => route_name === 'project',
  )?.value;
  const fields = [
    { label: 'Фонд', value: item.org_name },
    {
      label: 'Категория',
      value: categoryId
        ? categories?.find(({ id }) => id === categoryId)?.title ||
          `№${categoryId}`
        : undefined,
    },
    {
      label: 'Проект',
      value: project || (item.project_id ? `№${item.project_id}` : undefined),
    },
  ].filter(({ value }) => Boolean(value));

  if (!fields.length) return null;

  return (
    <dl className={styles['news__article-details']}>
      {fields.map(({ label, value }) => (
        <div key={label} className={styles['news__article-detail']}>
          <Typography
            component="dt"
            variant="inherit"
            className={styles['news__detail-label']}
          >
            {label}
          </Typography>
          <Typography
            component="dd"
            variant="inherit"
            className={styles['news__detail-value']}
          >
            {value}
          </Typography>
        </div>
      ))}
    </dl>
  );
};
