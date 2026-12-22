import { Link, useParams } from 'react-router';

import { cn } from '@/shared/lib';
import { Button, Typography } from '@/shared/ui';

import back from '../assets/back.svg';
import { Activity, Contacts } from './overview';
import { ProfileHeader } from './profile-header';
import { Relatives } from './relatives';

const tabs = [
  ['Обзор', 'w-42'],
  ['Личные данные', 'w-52'],
  ['Родственники', 'w-50'],
  ['Обращения', 'w-47'],
  ['Файлы', 'w-39'],
  ['Документы для печати', 'w-62'],
  ['Сборы', 'w-40'],
  ['История изменений', 'w-59'],
];

const pageStyle = 'px-12 font-(family-name:--font-golos) antialiased';

export function Beneficiaries() {
  return (
    <Typography
      component="h1"
      variant="screenTitle"
      className={cn(pageStyle, 'py-6')}
    >
      База подопечных
    </Typography>
  );
}

export function BeneficiaryProfile() {
  const { id } = useParams();
  return (
    <div className={cn(pageStyle, 'flex flex-col gap-4 pt-5 pb-8')}>
      <Button
        component={Link}
        to=".."
        variant="link"
        className="h-7 font-medium"
      >
        <img src={back} alt="" className="size-3.75" />
        База подопечных
      </Button>
      {id === '102' ? (
        <>
          <div className="flex flex-col gap-11">
            <ProfileHeader />
            <div
              className="flex gap-1 rounded-full bg-(--border-divider) p-1"
              aria-label="Разделы карточки"
              role="group"
            >
              {tabs.map(([label, width]) => {
                const current = label === 'Обзор';
                return (
                  <Button
                    key={label}
                    aria-current={current ? 'page' : undefined}
                    variant="ghost"
                    className={cn(
                      width,
                      'grow rounded-full',
                      current
                        ? 'bg-(--surface-white) text-(--text-link)'
                        : 'font-medium',
                    )}
                  >
                    {label}
                  </Button>
                );
              })}
            </div>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)_33.75rem] items-start gap-5">
            <div className="grid gap-4">
              <Activity />
            </div>
            <div className="grid gap-4">
              <Contacts />
              <Relatives />
            </div>
          </div>
        </>
      ) : (
        <Typography component="h1" variant="screenTitle">
          Подопечный не найден
        </Typography>
      )}
    </div>
  );
}
