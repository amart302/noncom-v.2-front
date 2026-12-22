import { cn } from '@/shared/lib';
import { Card, Typography } from '@/shared/ui';

import chevronRight from '../assets/chevron-right.svg';

export function SummaryCard({
  title,
  subtitle,
  entries,
}: {
  title: string;
  subtitle?: string;
  entries: { label: string; value: string; critical?: boolean }[];
}) {
  return (
    <Card className="h-42 min-w-0 px-4 pt-3">
      <div className="flex h-14 flex-col gap-1">
        <div className="flex h-7 items-center justify-between gap-2">
          <Typography component="h2" className="text-base/5.75 font-semibold">
            {title}
          </Typography>
          <img src={chevronRight} alt="" />
        </div>
        {subtitle && (
          <Typography variant="caption" className="text-(--text-secondary)">
            {subtitle}
          </Typography>
        )}
      </div>
      <div className="divide-y divide-(--border-divider)">
        {entries.map(({ label, value, critical }) => (
          <div
            key={label}
            className="flex items-center justify-between gap-2 py-2.5"
          >
            <Typography
              component="span"
              variant="caption"
              className="text-(--text-secondary)"
            >
              {label}
            </Typography>
            <Typography
              component="span"
              variant="metric"
              className={cn(
                'shrink-0 text-(--text-link)',
                subtitle ? 'text-lg/6' : 'text-[22px]/6',
                critical && 'text-(--status-critical)',
              )}
            >
              {value}
            </Typography>
          </div>
        ))}
      </div>
    </Card>
  );
}
