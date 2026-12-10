import { Typography } from './typography';
import styles from './workspace-bar.module.scss';

const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
  dateStyle: 'long',
  timeZone: 'Europe/Moscow',
});

export const WorkspaceBar = ({ title }: { title: string }) => {
  const today = new Date();

  return (
    <header className={styles['workspace-bar']}>
      <Typography
        component="span"
        variant="inherit"
        className={styles['workspace-bar__title']}
      >
        {title}
      </Typography>
      <div className={styles['workspace-bar__meta']}>
        <Typography
          component="span"
          variant="inherit"
          className={styles['workspace-bar__badge']}
        >
          Общая база
        </Typography>
        <Typography
          component="time"
          variant="inherit"
          className={styles['workspace-bar__date']}
          dateTime={today.toISOString()}
        >
          {dateFormatter.format(today)}
        </Typography>
      </div>
    </header>
  );
};
