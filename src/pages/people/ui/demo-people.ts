import type { PersonDraft } from './person-draft';

export type Person = {
  id: string;
  name: string;
  birthDate: string;
  city: string;
  phone?: string;
  fund: string;
  child?: boolean;
  relative?: { name: string; role: string };
  openRequests?: number;
  details?: PersonDraft;
};

export const demoPeople: Person[] = [
  {
    id: 'БП-00129',
    name: 'Соколова Мария Андреевна',
    birthDate: '1967-08-06',
    city: 'Казань',
    phone: '+7 (9••) •••-••-17',
    fund: 'БФ Аманат',
    relative: { name: 'Анна Соколова', role: 'дочь' },
  },
  {
    id: 'БП-00130',
    name: 'Соколов Сергей Петрович',
    birthDate: '1988-02-22',
    city: 'Казань',
    phone: '+7 (9••) •••-••-53',
    fund: 'БФ Аманат',
    relative: { name: 'Анна Соколова', role: 'супруга' },
  },
  {
    id: 'БП-00131',
    name: 'Никитин Даниил Алексеевич',
    birthDate: '2018-03-09',
    city: 'Самара',
    phone: '+7 (9••) •••-••-18',
    fund: 'Проект Добра',
    child: true,
    relative: {
      name: 'Никитина Ольга Павловна',
      role: 'законный представитель',
    },
  },
  {
    id: 'БП-00132',
    name: 'Воронцова Ирина Павловна',
    birthDate: '1984-11-26',
    city: 'Нижний Новгород',
    phone: '+7 (9••) •••-••-61',
    fund: 'БФ Аманат',
  },
  {
    id: 'БП-00133',
    name: 'Ильина Елена Андреевна',
    birthDate: '1977-05-02',
    city: 'Казань',
    phone: '+7 (9••) •••-••-54',
    fund: 'Проект Добра',
  },
  {
    id: 'БП-00134',
    name: 'Кузнецова Ольга Викторовна',
    birthDate: '1990-04-14',
    city: 'Самара',
    fund: 'Проект Добра',
    openRequests: 1,
  },
];
