import { cn } from '@/shared/lib';
import { Button, Card, Typography } from '@/shared/ui';

import { SummaryCard } from './summary-card';

export function DashboardSummary({
  sidebarCollapsed,
}: {
  sidebarCollapsed: boolean;
}) {
  return (
    <div className="flex gap-4">
      <Card className="min-w-0 flex-1 px-4 pt-4">
        <Typography component="h2" variant="widgetTitle" className="h-10">
          Ближайшие сроки
        </Typography>
        <div className="flex h-54 flex-col items-start justify-center gap-2">
          <Typography variant="bodySmall" className="text-(--text-secondary)">
            На ближайшую неделю сроков нет
          </Typography>
          <Button variant="link">Запланировать дело</Button>
        </div>
      </Card>
      <div
        className={cn(
          'flex min-w-0 flex-col gap-3',
          sidebarCollapsed ? 'w-176' : 'w-160',
        )}
      >
        <Card className="flex h-26 flex-col justify-center gap-2 border-0 bg-(--brand-blue) px-4">
          <Typography
            component="h2"
            variant="widgetTitle"
            className="text-lg/6 text-white"
          >
            Задачи CRM
          </Typography>
          <Typography
            variant="bodySmall"
            className="text-(--surface-blue-tint)"
          >
            В кабинете пока нет задач
          </Typography>
        </Card>
        <div
          className={cn(
            'grid gap-3',
            sidebarCollapsed
              ? 'max-w-175 grid-cols-2'
              : 'grid-cols-[312px_1fr]',
          )}
        >
          <SummaryCard
            title="Финансы"
            subtitle="Декабрь 2026"
            entries={[
              { label: 'Поступления', value: '0 ₽' },
              { label: 'Расходы', value: '0 ₽', critical: true },
            ]}
          />
          <SummaryCard
            title="Команда"
            entries={[
              { label: 'Активные сотрудники', value: '1' },
              { label: 'Команды', value: '0' },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
