import type { ReactNode } from 'react';

import { cn } from '@/shared/lib';
import { Button, Card, Typography } from '@/shared/ui';

import addTask from './assets/add-task.svg';
import attach from './assets/attach.svg';
import download from './assets/download.svg';
import next from './assets/next.svg';
import pdf from './assets/pdf.svg';
import task from './assets/task.svg';
import xlsx from './assets/xlsx.svg';

const tasks = [
  ['Подготовить продуктовый набор', 'В работе'],
  ['Согласовать время доставки', 'К выполнению'],
  ['Подтвердить адрес получателя', 'Завершена'],
];

const documents = [
  {
    name: 'Заявление на помощь.pdf',
    info: 'PDF · 248 КБ',
    icon: pdf,
    background: 'bg-(--surface-blue-tint)',
  },
  {
    name: 'Список продуктов.xlsx',
    info: 'XLSX · 36 КБ',
    icon: xlsx,
    background: 'bg-[#edf6f0]',
  },
];

function RequestPanel({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Card
      className={cn(
        'flex flex-col border-0 p-5 inset-ring inset-ring-(--border-card)',
        action ? 'gap-3' : 'gap-2',
      )}
    >
      <div className="flex items-center justify-between">
        <Typography component="h2" variant="widgetTitle" className="text-lg/6">
          {title}
        </Typography>
        {action}
      </div>
      {children}
    </Card>
  );
}

export function Tasks() {
  return (
    <RequestPanel
      title="Задачи в CRM"
      action={
        <Button
          variant="panelAction"
          className="w-33 justify-start gap-1"
          aria-disabled="true"
        >
          <img src={addTask} alt="" />
          Добавить задачу
        </Button>
      }
    >
      <ul className="divide-y divide-(--border-divider)">
        {tasks.map(([title, status]) => (
          <li key={title}>
            <Button
              variant="link"
              className="min-h-13 w-full gap-3"
              aria-disabled="true"
            >
              <span className="grid size-9 place-items-center rounded-full bg-(--surface-blue-tint)">
                <img src={task} alt="" />
              </span>
              <Typography
                component="span"
                className="flex-1 text-left leading-5 font-medium text-(--text-link)"
              >
                {title}
              </Typography>
              <Typography
                component="span"
                variant="caption"
                className={cn(
                  'leading-4.25',
                  status === 'В работе'
                    ? 'font-medium text-(--status-active-text)'
                    : 'text-(--text-secondary)',
                )}
              >
                {status}
              </Typography>
              <span className="grid size-4 place-items-center">
                <img src={next} alt="" />
              </span>
            </Button>
          </li>
        ))}
      </ul>
    </RequestPanel>
  );
}

export function Documents() {
  return (
    <RequestPanel
      title="Документы обращения"
      action={
        <Button
          variant="ghost"
          size="icon"
          className="size-9"
          aria-label="Прикрепить документ"
          aria-disabled="true"
        >
          <img src={attach} alt="" />
        </Button>
      }
    >
      <ul className="divide-y divide-(--border-divider)">
        {documents.map(({ name, info, icon, background }) => (
          <li key={name}>
            <div className="flex h-14 items-center gap-3">
              <span
                className={cn(
                  'grid size-9 place-items-center rounded-2xl',
                  background,
                )}
              >
                <img src={icon} alt="" />
              </span>
              <div className="grid flex-1 gap-1">
                <Typography
                  variant="bodySmall"
                  className="font-medium text-(--text-link)"
                >
                  {name}
                </Typography>
                <Typography
                  variant="caption"
                  className="text-(--text-secondary)"
                >
                  {info}
                </Typography>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="size-9"
                aria-label={`Скачать ${name}`}
                aria-disabled="true"
              >
                <img src={download} alt="" />
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </RequestPanel>
  );
}

export function Results() {
  return (
    <RequestPanel title="Результаты помощи">
      <Typography
        variant="bodySmall"
        className="leading-4.75 text-(--text-secondary)"
      >
        По этому обращению пока нет записей
      </Typography>
    </RequestPanel>
  );
}
