import { Button, Typography } from '@/shared/ui';

import type { PersonProfile } from '../api/person-overview-api';
import editUrl from '../assets/edit.svg';
import historyUrl from '../assets/history.svg';
import { displayDate } from '../model/person-date';
import { documentLabels } from '../model/person-draft';
import { maskPhone } from '../model/person-phone';
import styles from './person-personal-data.module.scss';

type Field = [label: string, value: string | undefined];

const dateValue = (value?: string) => (value ? displayDate(value) : undefined);

const DataGroup = ({ title, fields }: { title: string; fields: Field[] }) => (
  <section className={styles.personal__group}>
    <Typography component="h2" variant="h3" className={styles.personal__title}>
      {title}
    </Typography>
    <dl className={styles.personal__grid}>
      {fields.map(([label, value]) => (
        <div key={label} className={styles.personal__field}>
          <Typography
            component="dt"
            variant="inherit"
            className={styles.personal__label}
          >
            {label}
          </Typography>
          <Typography
            component="dd"
            variant="inherit"
            className={styles.personal__value}
          >
            {value?.trim() || 'Не заполнено'}
          </Typography>
        </div>
      ))}
    </dl>
  </section>
);

const sexLabels = { female: 'Женский', male: 'Мужской' };

export const PersonPersonalData = ({
  profile,
  onOpenHistory,
}: {
  profile: PersonProfile;
  onOpenHistory: () => void;
}) => {
  const { document, representative } = profile;
  const documentType = document?.documentType;
  const mainFields: Field[] = [
    ['Фамилия, имя, отчество', profile.name],
    ['Дата рождения', dateValue(profile.dob)],
    ['Телефон', profile.phone ? maskPhone(profile.phone) : undefined],
    ['Email', profile.email],
    ['Населённый пункт', profile.city],
    ['Пол', profile.sex ? sexLabels[profile.sex] : undefined],
    ['Адрес регистрации', profile.registrationAddress],
    ['Адрес проживания', profile.residenceAddress],
  ];
  const documentFields: Field[] = [
    [
      'Тип документа',
      documentType === 'passport'
        ? 'Паспорт РФ'
        : documentType
          ? documentLabels[documentType]
          : undefined,
    ],
    [
      'Серия и номер',
      document?.documentNumber
        ? documentType === 'passport'
          ? '•••• ••••••'
          : '••••••'
        : undefined,
    ],
    ['Кем выдан', document?.issuedBy],
    ['Дата выдачи', dateValue(document?.issuedAt)],
  ];
  if (documentType === 'birth_certificate') {
    documentFields.push(
      ['Номер актовой записи', document?.birthRecordNumber],
      ['Дата актовой записи', dateValue(document?.birthRecordDate)],
    );
  } else {
    documentFields.push([
      'Код подразделения',
      document?.departmentCode ? '•••-•••' : undefined,
    ]);
  }
  documentFields.push(
    ['Место рождения', document?.birthPlace],
    ['Законный представитель (если нужен)', representative?.name],
  );

  return (
    <div className={styles.personal}>
      <div className={styles.personal__notice}>
        <img className={styles['personal__notice-icon']} src={editUrl} alt="" />
        <Typography
          variant="inherit"
          className={styles['personal__notice-text']}
        >
          Карточку может изменить сотрудник фонда с правом редактирования. В
          истории сохраняются автор, фонд, время, старые и новые значения.
        </Typography>
      </div>
      <DataGroup title="Основные сведения" fields={mainFields} />
      <DataGroup
        title="Документ, удостоверяющий личность"
        fields={documentFields}
      />
      <Button
        variant="ghost"
        size="none"
        className={styles.personal__history}
        onClick={onOpenHistory}
      >
        <img
          className={styles['personal__history-icon']}
          src={historyUrl}
          alt=""
        />
        <Typography
          component="span"
          variant="inherit"
          className={styles['personal__history-label']}
        >
          Открыть историю изменений
        </Typography>
      </Button>
    </div>
  );
};
