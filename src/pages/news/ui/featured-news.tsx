import { Link } from 'react-router';

import { Typography } from '@/shared/ui';

import { getNewsHref, type News } from '../api/news-api';
import readArrowUrl from '../assets/read-arrow.svg';
import styles from './news.module.scss';
import { NewsCover } from './news-cover';

export const FeaturedNews = ({
  item,
  categoryName,
  feedCategoryId,
}: {
  item: News;
  categoryName?: string;
  feedCategoryId?: number;
}) => (
  <article
    className={styles.news__featured}
    aria-labelledby="featured-news-title"
  >
    <NewsCover
      source={item.photo?.original || item.photo?.medium || item.photo?.small}
      className={styles['news__featured-cover']}
    />
    <div className={styles['news__featured-content']}>
      <div className={styles['news__featured-meta']}>
        <Typography
          component="span"
          variant="inherit"
          className={styles['news__featured-label']}
        >
          Главная новость
        </Typography>
        <Typography
          component="span"
          variant="inherit"
          className={styles.news__date}
        >
          {item.date}
        </Typography>
        {categoryName && (
          <Typography
            component="span"
            variant="inherit"
            className={styles.news__tag}
          >
            {categoryName}
          </Typography>
        )}
      </div>
      <Typography
        component="h2"
        variant="h2"
        id="featured-news-title"
        className={styles['news__featured-title']}
      >
        {item.title}
      </Typography>
      {item.preview && (
        <Typography className={styles['news__featured-preview']}>
          {item.preview}
        </Typography>
      )}
      <Link
        to={getNewsHref(item)}
        state={{ categoryId: feedCategoryId }}
        className={styles['news__featured-link']}
      >
        <Typography
          component="span"
          variant="inherit"
          className={styles['news__action-label']}
        >
          Читать новость
        </Typography>
        <img src={readArrowUrl} alt="" className={styles['news__read-arrow']} />
      </Link>
    </div>
  </article>
);
