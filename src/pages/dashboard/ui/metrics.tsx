import { Link } from 'react-router';

import { cn } from '@/shared/lib';
import { Card, Typography } from '@/shared/ui';

import chevronRight from '../assets/chevron-right.svg';
import clipboard from '../assets/clipboard.svg';
import files from '../assets/files.svg';
import folder from '../assets/folder.svg';
import users from '../assets/users.svg';
import { MetricIcon } from './metric-icon';

const metrics = [
  { title: 'Проекты', icon: folder, to: '/projects' },
  { title: 'Обращения', icon: clipboard, to: '#' },
  { title: 'Подопечные', icon: users, to: '#' },
  { title: 'Грантовые заявки', icon: files, to: '#' },
];

export function Metrics({ sidebarCollapsed }: { sidebarCollapsed: boolean }) {
  return (
    <section
      aria-label="Сводка фонда"
      className={cn(
        'grid gap-3',
        sidebarCollapsed
          ? 'max-w-437 grid-cols-4'
          : 'grid-cols-[388px_repeat(3,1fr)]',
      )}
    >
      {metrics.map(({ title, icon, to }) => (
        <Card
          component={Link}
          key={title}
          to={to}
          className="block h-30 min-w-0 overflow-hidden px-4"
        >
          <div className="flex h-25 items-center gap-2">
            <MetricIcon src={icon} />
            <Typography
              component="span"
              className="min-w-0 flex-1 text-sm/4.75 font-semibold"
            >
              {title}
            </Typography>
            <Typography
              component="span"
              variant="metric"
              className="w-8 shrink-0 text-right text-(--brand-blue)"
            >
              0
            </Typography>
            <img src={chevronRight} alt="" />
          </div>
        </Card>
      ))}
    </section>
  );
}
