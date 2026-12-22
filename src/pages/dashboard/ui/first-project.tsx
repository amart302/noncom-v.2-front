import { Link } from 'react-router';

import { Button, Card, Typography } from '@/shared/ui';

import folder from '../assets/folder.svg';
import { MetricIcon } from './metric-icon';

export function FirstProject() {
  return (
    <Card className="flex h-48 flex-col gap-3 px-6 py-5">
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
        <Button variant="link">Настроить профиль НКО</Button>
      </div>
    </Card>
  );
}
