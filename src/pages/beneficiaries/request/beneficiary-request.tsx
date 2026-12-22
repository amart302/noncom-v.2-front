import { Link } from 'react-router';

import { Button, Card, Typography } from '@/shared/ui';

import addResult from './assets/add-result.svg';
import back from './assets/back.svg';
import edit from './assets/edit.svg';
import groceries from './assets/groceries.png';
import { RequestDetails } from './request-details';
import { Documents, Results, Tasks } from './request-panels';

export function BeneficiaryRequest() {
  return (
    <div className="flex flex-col gap-4 px-8 py-6 font-(family-name:--font-golos) antialiased">
      <div className="flex items-center justify-between">
        <Button
          component={Link}
          to="/beneficiaries/102"
          variant="link"
          className="h-7 gap-1 font-medium"
        >
          <img src={back} alt="" />
          Алина Сергеевна Иванова
        </Button>
        <div className="flex gap-2">
          <Button className="w-46 gap-1" aria-disabled="true">
            <span className="grid size-6 place-items-center">
              <img src={addResult} alt="" />
            </span>
            Добавить результат
          </Button>
          <Button
            variant="outline"
            className="w-34 px-0 text-(--text-link)"
            aria-disabled="true"
          >
            <img src={edit} alt="" />
            Редактировать
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_30rem] items-start gap-6">
        <div className="grid gap-5">
          <Card className="flex flex-col gap-4 border-0 p-5 inset-ring inset-ring-(--border-card)">
            <div className="grid grid-cols-2 items-center gap-6">
              <div className="flex flex-col gap-4">
                <Typography component="h1" className="text-[32px]/10 font-bold">
                  Нужны продукты
                </Typography>
                <Typography className="max-w-110 text-lg/6.5">
                  Семье нужен продуктовый набор с доставкой
                  <br />
                  на дом.
                </Typography>
                <Button className="w-30" aria-disabled="true">
                  Создать сбор
                </Button>
              </div>
              <img
                src={groceries}
                alt="Продуктовый набор"
                className="h-66 w-full rounded-xl object-cover"
              />
            </div>
            <div className="h-px bg-(--border-divider)" />
            <RequestDetails />
          </Card>
          <Tasks />
        </div>
        <div className="grid gap-5">
          <Documents />
          <Results />
        </div>
      </div>
    </div>
  );
}
