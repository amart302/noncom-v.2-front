import { Fragment } from 'react';
import { Link } from 'react-router';

import { Button, Card, Typography } from '@/shared/ui';

import call from '../assets/call.svg';
import edit from '../assets/edit.svg';
import portrait from '../assets/portrait.png';

const details = [
  ['Город', 'Назрань', 'w-57'],
  ['Дата рождения', '18 июля 1992', 'w-70'],
  ['Регистрация', '13 ноября 2026 · Фонд «Добро»', 'flex-1'],
];
const totals = [
  ['Открытые обращения', 3],
  ['Записи о помощи', 3],
  ['Родственники', 4],
] as const;

export function ProfileHeader() {
  return (
    <div className="grid grid-cols-[27.5rem_1fr] gap-5">
      <Card
        component="div"
        className="relative flex h-81 items-end justify-center gap-2 overflow-hidden border-0 bg-(--surface-subtle) pb-3.5"
      >
        <img
          src={portrait}
          alt="Алина Иванова"
          className="absolute inset-0 size-full object-cover"
        />
        <Button
          component={Link}
          to="#contacts"
          variant="ghost"
          className="relative w-38 bg-(--surface-white) text-(--text-link)"
          onClick={() => document.getElementById('contacts')?.focus()}
        >
          <img src={call} alt="" className="size-4" />
          Связаться
        </Button>
        <Button className="relative w-38">Новое обращение</Button>
      </Card>
      <Card className="relative flex flex-col justify-center gap-4 px-6 pt-5 pb-4">
        <div className="flex flex-col gap-1">
          <Typography
            component="span"
            variant="caption"
            className="flex h-6 w-17 items-center justify-center rounded-full bg-(--surface-blue-tint) font-semibold text-(--text-link)"
          >
            Д-102
          </Typography>
          <Typography component="h1" className="text-[40px]/12 font-bold">
            Алина Сергеевна Иванова
          </Typography>
          <Button
            aria-label="Изменить карточку"
            variant="ghost"
            size="icon"
            className="absolute top-8.25 right-5"
          >
            <img src={edit} alt="" className="size-[14.467px]" />
          </Button>
        </div>
        <div className="flex h-15 items-center gap-4">
          {details.map(([label, value, width], index) => (
            <Fragment key={label}>
              {index > 0 && (
                <div aria-hidden className="h-9 w-px bg-(--border-divider)" />
              )}
              <dl className={`grid gap-1 ${width}`}>
                <Typography
                  component="dt"
                  variant="caption"
                  className="text-(--text-secondary)"
                >
                  {label}
                </Typography>
                <Typography
                  component="dd"
                  className="text-[15px]/5.25 font-semibold"
                >
                  {value}
                </Typography>
              </dl>
            </Fragment>
          ))}
        </div>
        <dl className="grid grid-cols-3 gap-6 border-t border-(--border-divider) pt-3">
          {totals.map(([label, value]) => (
            <div key={label} className="flex flex-col-reverse gap-1">
              <Typography
                component="dt"
                variant="bodySmall"
                className="text-(--text-secondary)"
              >
                {label}
              </Typography>
              <Typography
                component="dd"
                variant="metric"
                className="text-(--brand-blue)"
              >
                {value}
              </Typography>
            </div>
          ))}
        </dl>
      </Card>
    </div>
  );
}
