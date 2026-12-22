import type { ReactNode } from 'react';

import { Card, Typography } from '@/shared/ui';

type PanelProps = {
  title: string;
  icon: string;
  iconSize: string;
  children: ReactNode;
  action?: ReactNode;
  id?: string;
};

export function Panel({
  title,
  icon,
  iconSize,
  children,
  action,
  id,
}: PanelProps) {
  return (
    <Card
      id={id}
      tabIndex={id ? -1 : undefined}
      className="flex flex-col gap-2 px-5 py-4"
    >
      <div className="flex items-center justify-between">
        <Typography
          component="h2"
          variant="widgetTitle"
          className="flex items-center gap-2"
        >
          <span className="flex size-9 items-center justify-center rounded-full bg-(--surface-blue-tint)">
            <img src={icon} alt="" className={iconSize} />
          </span>
          {title}
        </Typography>
        {action}
      </div>
      {children}
    </Card>
  );
}
