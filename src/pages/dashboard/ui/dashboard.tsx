import './dashboard.scss';

import { useState } from 'react';
import { Link } from 'react-router';

import { cn } from '@/shared/lib';
import { Button, Card, Typography } from '@/shared/ui';

import chevronDown from '../assets/chevron-down.svg';
import chevronRight from '../assets/chevron-right.svg';
import clipboard from '../assets/clipboard.svg';
import files from '../assets/files.svg';
import folder from '../assets/folder.svg';
import plus from '../assets/plus.svg';
import users from '../assets/users.svg';

const metrics = [
  { title: 'Проекты', icon: folder, to: '/projects' },
  { title: 'Обращения', icon: clipboard },
  { title: 'Подопечные', icon: users },
  { title: 'Грантовые заявки', icon: files },
];

const linkStyle = 'h-auto p-0 text-[13px]/4.5 font-semibold text-(--text-link)';

function MetricIcon({ src }: { src: string }) {
  return (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-(--surface-blue-tint)">
      <img src={src} alt="" />
    </span>
  );
}

function DashboardActions() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="relative flex shrink-0 items-center gap-3">
      <Button
        variant="outline"
        size="lg"
        className="w-42 justify-between text-[13px]/4.5"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((open) => !open)}
      >
        Быстрые действия
        <span className="flex size-4 items-center justify-center">
          <img src={chevronDown} alt="" />
        </span>
      </Button>
      {menuOpen && (
        <div className="absolute top-full left-0 z-10 mt-2 w-60 rounded-lg border border-(--border-interface) bg-(--surface-white) p-2 shadow-lg">
          <Button
            component={Link}
            to="/projects"
            variant="ghost"
            className="block h-auto w-full rounded-md py-2 text-left leading-4.875 font-normal text-(--text-secondary) hover:bg-(--surface-blue-tint)"
          >
            Создать проект
          </Button>
        </div>
      )}
      <Button component={Link} to="/projects" size="lg" className="w-28">
        <img src={plus} alt="" /> Создать
      </Button>
    </div>
  );
}

function FirstProject() {
  return (
    <Card className="dashboard-first-project flex h-48 flex-col gap-3 px-6 py-5">
      <div className="flex h-8 items-center gap-2">
        <MetricIcon src={folder} />
        <Typography component="h2" variant="widgetTitle">
          Ваш первый проект
        </Typography>
      </div>
      <Typography className="max-w-112.5 text-(--text-secondary)">
        Укажите название и цель. К проекту можно будет привязать обращения,
        документы и расходы.
      </Typography>
      <div className="flex items-center gap-4">
        <Button component={Link} to="/projects" className="w-35 shrink-0">
          Создать проект
        </Button>
        <Button variant="ghost" className={linkStyle}>
          Настроить профиль НКО
        </Button>
      </div>
    </Card>
  );
}

function Calendar() {
  const [selectedDay, setSelectedDay] = useState(14);
  return (
    <Card className="flex h-48 flex-col gap-2 px-4 py-3">
      <div className="flex h-8 items-center justify-between gap-2">
        <Typography component="h2" variant="widgetTitle" className="text-lg/6">
          Ближайшие мероприятия
        </Typography>
        <Button
          variant="ghost"
          className="h-auto p-0 text-xs font-medium text-(--text-link)"
        >
          Весь календарь
        </Button>
      </div>
      <div className="grid h-14 grid-cols-7 items-center rounded-xl bg-(--surface-calendar) px-2">
        {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((day, index) => {
          const date = 14 + index;
          return (
            <Button
              key={day}
              variant="ghost"
              aria-pressed={selectedDay === date}
              onClick={() => setSelectedDay(date)}
              className="h-auto w-full flex-col gap-1 p-0 text-xs font-normal text-(--text-secondary)"
            >
              {day}
              <Typography
                component="span"
                variant="action"
                className={cn(
                  'flex size-6 items-center justify-center rounded-full leading-4.25',
                  selectedDay === date && 'bg-(--brand-blue) text-white',
                )}
              >
                {date}
              </Typography>
            </Button>
          );
        })}
      </div>
      <Typography variant="bodySmall" className="text-(--text-secondary)">
        Ближайших мероприятий пока нет
      </Typography>
    </Card>
  );
}

function Metrics() {
  return (
    <section aria-label="Сводка фонда" className="dashboard-metrics grid gap-3">
      {metrics.map(({ title, icon, to }) => {
        const content = (
          <>
            <MetricIcon src={icon} />
            <Typography
              component="span"
              className="dashboard-metric-label min-w-0 flex-1 text-sm/4.75 font-semibold"
            >
              {title}
            </Typography>
            <Typography
              component="span"
              variant="metric"
              className="dashboard-metric-value w-8 shrink-0 text-right text-(--brand-blue)"
            >
              0
            </Typography>
            <img src={chevronRight} alt="" />
          </>
        );
        const className = 'flex h-30 min-w-0 items-start overflow-hidden';
        const row =
          'dashboard-metric-row flex h-25 shrink-0 items-center gap-2 px-4';
        return to ? (
          <Card component={Link} key={title} to={to} className={className}>
            <span className={row}>{content}</span>
          </Card>
        ) : (
          <Card component="div" key={title} className={className}>
            <div className={row}>{content}</div>
          </Card>
        );
      })}
    </section>
  );
}

function SummaryCard({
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
      {entries.map(({ label, value, critical }, index) => (
        <div
          key={label}
          className={cn(
            'flex h-11 items-center justify-between gap-2',
            index > 0 && 'border-t border-(--border-divider)',
          )}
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
              'shrink-0 text-[22px]/6 text-(--text-link)',
              subtitle && 'text-lg/6',
              critical && 'text-(--status-critical)',
            )}
          >
            {value}
          </Typography>
        </div>
      ))}
    </Card>
  );
}

export function Dashboard() {
  return (
    <div className="dashboard flex flex-col gap-5 px-8 py-6 font-(family-name:--font-golos) min-[1600px]:px-12">
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <Typography
            component="h1"
            variant="screenTitle"
            className="text-[40px]/12.25 tracking-normal"
          >
            Рабочий стол
          </Typography>
          <Typography className="text-sm/4.75 text-(--text-secondary)">
            Понедельник, 14 декабря
          </Typography>
        </div>
        <DashboardActions />
      </div>
      <div className="dashboard-intro grid gap-4">
        <FirstProject />
        <Calendar />
      </div>
      <Metrics />
      <div className="dashboard-summary grid gap-4">
        <Card className="flex h-71 flex-col px-4 pt-4 pb-3">
          <Typography
            component="h2"
            variant="widgetTitle"
            className="h-10 shrink-0"
          >
            Ближайшие сроки
          </Typography>
          <div className="flex flex-1 flex-col items-start justify-center gap-2">
            <Typography variant="bodySmall" className="text-(--text-secondary)">
              На ближайшую неделю сроков нет
            </Typography>
            <Button variant="ghost" className={linkStyle}>
              Запланировать дело
            </Button>
          </div>
        </Card>
        <div className="flex min-w-0 flex-col gap-3">
          <section className="flex h-26 flex-col justify-center gap-2 rounded-2xl bg-(--brand-blue) px-4">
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
          </section>
          <div className="dashboard-summary-details grid gap-3">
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
    </div>
  );
}
