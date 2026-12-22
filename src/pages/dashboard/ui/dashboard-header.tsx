import { useState } from 'react';
import { Link } from 'react-router';

import { Button, Typography } from '@/shared/ui';

import chevronDown from '../assets/chevron-down.svg';
import plus from '../assets/plus.svg';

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
            className="block h-auto w-full rounded-md py-2 text-left text-(--text-secondary)"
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

export function DashboardHeader() {
  return (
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
  );
}
