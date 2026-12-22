import { useState } from 'react';
import { Link } from 'react-router';

import { Button, Typography } from '@/shared/ui';

import check from '../assets/check.svg';
import clipboard from '../assets/clipboard.svg';
import copy from '../assets/copy.svg';
import more from '../assets/more.svg';
import next from '../assets/next.svg';
import phone from '../assets/phone.svg';
import { Panel } from './panel';

type Entry = {
  title: string;
  description: string;
  date?: string;
  urgent?: boolean;
  to?: string;
};
const requests: Entry[] = [
  {
    title: 'Доставка продуктов',
    description: '№ 4582 · Адресная помощь',
    date: '18 декабря',
    urgent: true,
    to: 'requests/4582',
  },
  {
    title: 'Консультация по документам',
    description: '№ 4586 · Юридическая помощь',
    date: '22 декабря',
  },
  {
    title: 'Сопровождение на приём',
    description: '№ 4591 · Социальное сопровождение',
    date: '24 декабря',
  },
];
const history: Entry[] = [
  { title: 'Продуктовый набор', description: '8 декабря 2026 · Фонд «Добро»' },
  {
    title: 'Юридическая консультация',
    description: '2 декабря 2026 · Фонд «Добро»',
  },
  {
    title: 'Помощь с покупкой лекарств',
    description: '24 ноября 2026 · Фонд «Добро»',
  },
];

function Entries({ entries }: { entries: Entry[] }) {
  return (
    <ul className="divide-y divide-(--border-divider)">
      {entries.map(({ title, description, date, urgent, to }) => (
        <li
          key={title}
          className="relative flex items-center justify-between gap-4 py-3 pl-1"
        >
          <div className="grid gap-1">
            <Typography component="h3" className="text-base/5.5 font-semibold">
              {to ? (
                <Button
                  component={Link}
                  to={to}
                  variant="link"
                  className="text-base/5.5 text-(--text-primary) after:absolute after:inset-0"
                >
                  {title}
                </Button>
              ) : (
                title
              )}
            </Typography>
            <Typography variant="bodySmall" className="text-(--text-secondary)">
              {description}
            </Typography>
          </div>
          {date ? (
            <div className="flex w-54.5 items-center gap-7">
              <Typography
                variant="action"
                className={
                  urgent
                    ? 'w-22 text-(--status-critical)'
                    : 'w-22 text-(--text-secondary)'
                }
              >
                {date}
              </Typography>
              <Typography
                variant="caption"
                className="w-14 font-medium text-(--status-active-text)"
              >
                В работе
              </Typography>
              <img src={more} alt="" className="size-4" />
            </div>
          ) : (
            <div className="pr-1">
              <img src={next} alt="" className="size-4.5 p-0.75" />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

export function Activity() {
  return (
    <>
      <Panel
        title="Открытые обращения"
        icon={clipboard}
        iconSize="size-4.25"
        action={<Button variant="panelAction">Все обращения</Button>}
      >
        <Entries entries={requests} />
      </Panel>
      <Panel
        title="История помощи"
        icon={check}
        iconSize="size-[14.167px]"
        action={<Button variant="panelAction">Записать помощь</Button>}
      >
        <Entries entries={history} />
      </Panel>
    </>
  );
}

const contacts = [
  ['Телефон', '+1 202 555 0100', 'tel:+12025550100'],
  ['Почта', 'family1@example.test', 'mailto:family1@example.test'],
  ['Telegram', '@alina_noncom_demo', 'https://t.me/alina_noncom_demo'],
];

export function Contacts() {
  const [message, setMessage] = useState('');
  async function copyContact(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setMessage('Скопировано: ' + value);
    } catch {
      setMessage('Не удалось скопировать контакт');
    }
  }
  return (
    <Panel
      title="Контакты"
      id="contacts"
      icon={phone}
      iconSize="size-[13.333px]"
    >
      <dl className="divide-y divide-(--border-divider)">
        {contacts.map(([label, value, href]) => (
          <div key={label} className="flex items-center gap-2 px-1 py-1.5">
            <Typography
              component="dt"
              variant="bodySmall"
              className="w-19 text-(--text-secondary)"
            >
              {label}
            </Typography>
            <dd className="flex flex-1 items-center justify-between">
              <Typography
                component="a"
                variant="bodySmall"
                href={href}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-(--text-link) hover:underline"
              >
                {value}
              </Typography>
              <Button
                variant="ghost"
                size="icon"
                className="size-8"
                aria-label={'Скопировать: ' + label}
                onClick={() => void copyContact(value)}
              >
                <img src={copy} alt="" className="size-4" />
              </Button>
            </dd>
          </div>
        ))}
      </dl>
      <Typography role="status" className="sr-only">
        {message}
      </Typography>
    </Panel>
  );
}
