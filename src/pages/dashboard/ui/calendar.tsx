import { useState } from 'react';

import { cn } from '@/shared/lib';
import { Button, Card, Typography } from '@/shared/ui';

export function Calendar() {
  const [selectedDay, setSelectedDay] = useState(14);
  return (
    <Card className="flex h-48 flex-col gap-2 px-4 py-3">
      <div className="flex h-8 items-center justify-between gap-2">
        <Typography component="h2" variant="widgetTitle" className="text-lg/6">
          Ближайшие мероприятия
        </Typography>
        <Button variant="link" className="text-xs font-medium">
          Весь календарь
        </Button>
      </div>
      <div className="grid h-14 grid-cols-7 items-center gap-0.5 rounded-xl bg-(--surface-calendar) px-2">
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
