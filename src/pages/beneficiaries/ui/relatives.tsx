import { useRef } from 'react';

import { Button, Card, Typography } from '@/shared/ui';

import arrow from '../assets/arrow.svg';
import brother from '../assets/brother.png';
import close from '../assets/close.svg';
import father from '../assets/father.png';
import mother from '../assets/mother.png';
import portrait from '../assets/portrait.png';
import sister from '../assets/sister.png';
import users from '../assets/users.svg';
import { Panel } from './panel';

const family = [
  ['Сергей Иванов', 'Отец', father],
  ['Елена Иванова', 'Мать', mother],
  ['Артём Иванов', 'Брат', brother],
  ['Мария Иванова', 'Сестра', sister],
];

function TreePerson({
  name,
  role,
  photo,
  beneficiary = false,
}: {
  name: string;
  role: string;
  photo: string;
  beneficiary?: boolean;
}) {
  return (
    <div className="flex shrink-0 flex-col items-center gap-2">
      <img
        src={photo}
        alt=""
        className={
          beneficiary
            ? 'size-17 rounded-[20px] object-cover'
            : 'size-15 rounded-2xl object-cover'
        }
      />
      <div className="flex flex-col gap-1">
        <Typography
          className={
            beneficiary
              ? 'leading-4.75 font-semibold text-(--text-link)'
              : 'leading-4.75 font-semibold'
          }
        >
          {name}
        </Typography>
        <Typography variant="caption" className="text-(--text-secondary)">
          {role}
        </Typography>
      </div>
    </div>
  );
}

export function Relatives() {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <Panel
      title="Родственники"
      icon={users}
      iconSize="size-4.25"
      action={
        <Button
          variant="panelAction"
          aria-haspopup="dialog"
          onClick={() => dialog.current?.showModal()}
        >
          Древо
        </Button>
      }
    >
      <table className="w-full border-separate border-spacing-0 text-left">
        <thead>
          <tr className="h-8">
            {['Имя', 'Родство'].map((label) => (
              <Typography
                key={label}
                component="th"
                scope="col"
                variant="caption"
                className="border-b border-(--border-divider) px-3 font-semibold text-(--text-secondary)"
              >
                {label}
              </Typography>
            ))}
          </tr>
        </thead>
        <tbody>
          {family.map(([name, role, photo]) => (
            <tr
              key={name}
              className="*:border-(--border-divider) not-last:*:border-b"
            >
              <td className="px-3">
                <Typography
                  variant="bodySmall"
                  className="flex h-18 items-center gap-2 font-medium text-(--text-link)"
                >
                  <img
                    className="size-8 rounded-lg object-cover"
                    src={photo}
                    alt=""
                  />
                  {name}
                </Typography>
              </td>
              <td className="w-30 px-3">
                <Typography
                  variant="bodySmall"
                  className="flex items-center justify-between text-(--text-secondary)"
                >
                  {role}
                  <img src={arrow} alt="" className="size-[9.333px]" />
                </Typography>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <dialog
        ref={dialog}
        aria-labelledby="tree-title"
        className="m-auto rounded-3xl backdrop:bg-(--text-primary)/34"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <Card className="flex h-98 w-180 flex-col gap-4 rounded-3xl border-0 px-8 py-7 inset-ring inset-ring-(--border-card)">
          <div className="flex h-14 shrink-0 justify-between">
            <div className="flex flex-col gap-1">
              <Typography
                component="h2"
                id="tree-title"
                className="text-2xl/7.75 font-semibold"
              >
                Семейное древо
              </Typography>
              <Typography
                variant="bodySmall"
                className="text-(--text-secondary)"
              >
                4 родственника
              </Typography>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="size-9"
              aria-label="Закрыть"
              onClick={() => dialog.current?.close()}
            >
              <img src={close} alt="" className="size-[16.625px]" />
            </Button>
          </div>
          <div className="flex h-65 shrink-0 flex-col items-center text-center">
            <TreePerson
              name="Алина Иванова"
              role="Подопечная"
              photo={portrait}
              beneficiary
            />
            <div className="h-5 w-px bg-(--text-secondary)/46" />
            <div className="w-117 border-t border-(--text-secondary)/46" />
            <div className="grid w-full grid-cols-4 px-4">
              {family.map(([name, role, photo]) => (
                <div key={name} className="flex flex-col items-center">
                  <div className="h-5 w-px bg-(--text-secondary)/46" />
                  <TreePerson name={name} role={role} photo={photo} />
                </div>
              ))}
            </div>
          </div>
        </Card>
      </dialog>
    </Panel>
  );
}
