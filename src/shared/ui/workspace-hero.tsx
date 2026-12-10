import { useId } from 'react';
import { Link } from 'react-router';

import plusUrl from './assets/plus.svg';
import { HelpIllustration } from './help-illustration';
import { Typography } from './typography';
import styles from './workspace-hero.module.scss';

type WorkspaceHeroProps = {
  title: string;
  description: string;
  addLink?: { to: string; label: string };
  caption?: string;
};

export const WorkspaceHero = ({
  title,
  description,
  addLink,
  caption,
}: WorkspaceHeroProps) => {
  const titleId = useId();

  return (
    <section className={styles['workspace-hero']} aria-labelledby={titleId}>
      <div className={styles['workspace-hero__content']}>
        <Typography
          component="h1"
          variant="h1"
          className={styles['workspace-hero__title']}
          id={titleId}
        >
          {title}
        </Typography>
        <Typography
          variant="inherit"
          className={styles['workspace-hero__description']}
        >
          {description}
        </Typography>
        {addLink && (
          <Link className={styles['workspace-hero__add']} to={addLink.to}>
            <img
              className={styles['workspace-hero__add-icon']}
              src={plusUrl}
              alt=""
            />
            <Typography
              component="span"
              variant="inherit"
              className={styles['workspace-hero__add-label']}
            >
              {addLink.label}
            </Typography>
          </Link>
        )}
      </div>
      <figure className={styles['workspace-hero__figure']}>
        <HelpIllustration />
        {caption && (
          <Typography
            component="figcaption"
            variant="inherit"
            className={styles['workspace-hero__caption']}
          >
            {caption}
          </Typography>
        )}
      </figure>
    </section>
  );
};
