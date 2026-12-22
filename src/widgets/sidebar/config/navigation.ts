import {
  accountingIcon,
  beneficiariesIcon,
  conferencesIcon,
  crmIcon,
  dashboardIcon,
  documentsIcon,
  grantApplicationsIcon,
  mailingsIcon,
  noncomGptIcon,
  partnershipsIcon,
  projectsIcon,
  reportsIcon,
  servicesTariffsIcon,
  settingsIcon,
  websiteSocialIcon,
} from '../assets';

export type NavigationItem = {
  label: string;
  path: string;
  icon: string;
};

export const navigation = [
  {
    label: 'Рабочее пространство',
    items: [
      { label: 'Рабочий стол', path: '/dashboard', icon: dashboardIcon },
      { label: 'Проекты', path: '/projects', icon: projectsIcon },
    ],
  },
  {
    label: 'Сервисы НКО',
    items: [
      { label: 'CRM для НКО', path: '', icon: crmIcon },
      { label: 'Конференции', path: '', icon: conferencesIcon },
      {
        label: 'База подопечных',
        path: '/beneficiaries',
        icon: beneficiariesIcon,
      },
      { label: 'Грантовые заявки', path: '', icon: grantApplicationsIcon },
      { label: 'Noncom GPT', path: '', icon: noncomGptIcon },
      { label: 'Сайт и соцсети', path: '', icon: websiteSocialIcon },
      { label: 'Бухгалтерия', path: '', icon: accountingIcon },
    ],
  },
  {
    label: 'Связь и партнёрство',
    items: [
      { label: 'Рассылки', path: '', icon: mailingsIcon },
      { label: 'НКО помогают НКО', path: '', icon: partnershipsIcon },
    ],
  },
  {
    label: 'Организация',
    items: [
      { label: 'Документы', path: '', icon: documentsIcon },
      { label: 'Отчёты', path: '', icon: reportsIcon },
      { label: 'Настройки', path: '', icon: settingsIcon },
      { label: 'Сервисы и тарифы', path: '', icon: servicesTariffsIcon },
    ],
  },
];
