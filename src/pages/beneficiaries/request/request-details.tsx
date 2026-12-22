import { useState } from 'react';

import { cn } from '@/shared/lib';
import { Button, Typography } from '@/shared/ui';

import copy from './assets/copy.svg';

const rows = [
  [
    ['Проект', 'Помощь семье', 'text-(--text-link)'],
    [
      'Статус',
      'В работе',
      'flex h-6 items-center text-xs text-(--status-active-text)',
    ],
    ['Номер обращения', '№ 4582', 'font-semibold'],
  ],
  [
    ['Подопечный', 'Алина Иванова · Д-102', 'font-semibold'],
    ['Ответственный', 'Дмитрий Волков', 'font-semibold'],
    ['Срок', '18 декабря 2026', 'font-semibold text-(--status-critical)'],
  ],
  [
    ['Вид помощи', 'Продуктовая помощь'],
    ['Программа', 'Адресная помощь'],
    ['Принимающий фонд', 'Фонд «Добро»'],
  ],
];

export function RequestDetails() {
  const [message, setMessage] = useState('');

  async function copyDetails() {
    const details = rows
      .flat()
      .map(([label, value]) => `${label}: ${value}`)
      .join('\n');
    try {
      await navigator.clipboard.writeText(details);
      setMessage('Скопировано');
    } catch {
      setMessage('Не удалось скопировать сведения');
    }
  }

  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center gap-2">
        <Typography component="h2" className="flex-1 text-xl font-semibold">
          Сведения об обращении
        </Typography>
        <Typography variant="caption" role="status">
          {message}
        </Typography>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-9"
          aria-label="Скопировать сведения об обращении"
          onClick={() => void copyDetails()}
          onBlur={() => setMessage('')}
        >
          <img src={copy} alt="" />
        </Button>
      </div>
      <div className="flex flex-col gap-1">
        {rows.map((row, index) => (
          <div key={row[0][0]} className="flex flex-col gap-1">
            {index > 0 && <div className="h-px bg-(--border-divider)" />}
            <dl className="grid min-h-12 grid-cols-3 gap-6">
              {row.map(([label, value, style]) => (
                <div key={label} className="flex flex-col gap-1">
                  <Typography
                    component="dt"
                    variant="caption"
                    className="leading-4.25 text-(--text-secondary)"
                  >
                    {label}
                  </Typography>
                  <Typography
                    component="dd"
                    variant="bodySmall"
                    className={cn('font-medium', style)}
                  >
                    {value}
                  </Typography>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </section>
  );
}
