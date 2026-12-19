import './dashboard.scss';

import { useState } from 'react';
import { Link } from 'react-router';

import { cn } from '@/shared/lib';
import { Button, Typography } from '@/shared/ui';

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

const card =
  'rounded-2xl bg-(--surface-white) shadow-[inset_0_0_0_1px_var(--border-card)]';
const linkStyle = 'text-[13px]/[18px] font-semibold text-(--text-link)';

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
        className="w-42 justify-between text-[13px]/[18px]"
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
          <Link
            to="/projects"
            className="block rounded-md px-3 py-2 text-[13px] hover:bg-(--surface-blue-tint)"
          >
            Создать проект
          </Link>
        </div>
      )}
      <Link
        to="/projects"
        className="flex h-11 w-28 items-center justify-center gap-2 rounded-lg bg-(--brand-blue) text-[14px]/[19px] font-semibold text-white"
      >
        <img src={plus} alt="" /> Создать
      </Link>
    </div>
  );
}

function FirstProject() {
  return (
    <section
      className={cn(
        card,
        'dashboard-first-project flex h-48 flex-col gap-3 px-6 py-5',
      )}
    >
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
        <Link
          to="/projects"
          className="flex h-10 w-35 shrink-0 items-center justify-center rounded-lg bg-(--brand-blue) text-[13px]/[18px] font-semibold text-white"
        >
          Создать проект
        </Link>
        <button type="button" className={linkStyle}>
          Настроить профиль НКО
        </button>
      </div>
    </section>
  );
}

function Calendar() {
  const [selectedDay, setSelectedDay] = useState(14);
  return (
    <section className={cn(card, 'flex h-48 flex-col gap-2 px-4 py-3')}>
      <div className="flex h-8 items-center justify-between gap-2">
        <Typography
          component="h2"
          variant="widgetTitle"
          className="text-[18px]"
        >
          Ближайшие мероприятия
        </Typography>
        <button
          type="button"
          className="text-[12px]/[16px] font-medium whitespace-nowrap text-(--text-link)"
        >
          Весь календарь
        </button>
      </div>
      <div className="grid h-14 grid-cols-7 items-center rounded-xl bg-(--surface-calendar) px-2">
        {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((day, index) => {
          const date = 14 + index;
          return (
            <button
              key={day}
              type="button"
              aria-pressed={selectedDay === date}
              onClick={() => setSelectedDay(date)}
              className="flex flex-col items-center gap-1 text-[12px]/[16px]"
            >
              {day}
              <span
                className={cn(
                  'flex size-6 items-center justify-center rounded-full text-[13px]/[17px] font-semibold text-(--text-primary)',
                  selectedDay === date && 'bg-(--brand-blue) text-white',
                )}
              >
                {date}
              </span>
            </button>
          );
        })}
      </div>
      <p className="text-[13px]/[18px]">Ближайших мероприятий пока нет</p>
    </section>
  );
}

function Metrics() {
  return (
    <section aria-label="Сводка фонда" className="dashboard-metrics grid gap-3">
      {metrics.map(({ title, icon, to }) => {
        const content = (
          <>
            <MetricIcon src={icon} />
            <span className="dashboard-metric-label min-w-0 flex-1 text-[14px]/[19px] font-semibold text-(--text-primary)">
              {title}
            </span>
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
        const className = cn(
          card,
          'flex h-30 min-w-0 items-start overflow-hidden',
        );
        const row =
          'dashboard-metric-row flex h-25 shrink-0 items-center gap-2 px-4';
        return to ? (
          <Link key={title} to={to} className={className}>
            <span className={row}>{content}</span>
          </Link>
        ) : (
          <div key={title} className={className}>
            <div className={row}>{content}</div>
          </div>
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
    <section className={cn(card, 'h-42 min-w-0 px-4 pt-3')}>
      <div className="flex h-14 flex-col gap-1">
        <div className="flex h-7 items-center justify-between gap-2">
          <Typography
            component="h2"
            className="text-[16px]/[23px] font-semibold"
          >
            {title}
          </Typography>
          <img src={chevronRight} alt="" />
        </div>
        {subtitle && <p className="text-[12px]/[16px]">{subtitle}</p>}
      </div>
      {entries.map(({ label, value, critical }, index) => (
        <div
          key={label}
          className={cn(
            'flex h-11 items-center justify-between gap-2 text-[12px]/[16px]',
            index > 0 && 'border-t border-(--border-divider)',
          )}
        >
          <span>{label}</span>
          <span
            className={cn(
              'shrink-0 text-[22px]/[24px] font-semibold text-(--text-link)',
              subtitle && 'text-[18px]',
              critical && 'text-(--status-critical)',
            )}
          >
            {value}
          </span>
        </div>
      ))}
    </section>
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
            className="text-[40px]/[49px] tracking-normal"
          >
            Рабочий стол
          </Typography>
          <p className="text-[14px]/[19px]">Понедельник, 14 декабря</p>
        </div>
        <DashboardActions />
      </div>
      <div className="dashboard-intro grid gap-4">
        <FirstProject />
        <Calendar />
      </div>
      <Metrics />
      <div className="dashboard-summary grid gap-4">
        <section className={cn(card, 'flex h-71 flex-col px-4 pt-4 pb-3')}>
          <Typography
            component="h2"
            variant="widgetTitle"
            className="h-10 shrink-0"
          >
            Ближайшие сроки
          </Typography>
          <div className="flex flex-1 flex-col items-start justify-center gap-2 text-[13px]/[18px]">
            <p>На ближайшую неделю сроков нет</p>
            <button type="button" className={linkStyle}>
              Запланировать дело
            </button>
          </div>
        </section>
        <div className="flex min-w-0 flex-col gap-3">
          <section className="flex h-26 flex-col justify-center gap-2 rounded-2xl bg-(--brand-blue) px-4">
            <Typography
              component="h2"
              variant="widgetTitle"
              className="text-[18px] text-white"
            >
              Задачи CRM
            </Typography>
            <p className="text-[13px]/[18px] text-(--surface-blue-tint)">
              В кабинете пока нет задач
            </p>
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
