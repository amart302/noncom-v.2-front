import { isAxiosError } from 'axios';
import { type SubmitEvent, useEffect, useRef, useState } from 'react';

import { Button, Input, Typography } from '@/shared/ui';

import {
  type PersonOverview,
  type PersonProfile,
  updatePersonProfile,
} from '../api/person-overview-api';
import { localDate } from '../model/person-validation';
import styles from './person-overview-page.module.scss';

const representativeRoles = {
  mother: 'Мать',
  father: 'Отец',
  guardian: 'Опекун',
  legal_representative: 'Законный представитель',
};

export const PersonEditForm = ({
  card,
  organizationId,
  onSaved,
  onRefresh,
}: {
  card: PersonOverview['card'];
  organizationId: number;
  onSaved: (card: PersonOverview['card']) => void;
  onRefresh: () => void;
}) => {
  const { profile } = card;
  const [documentType, setDocumentType] = useState(
    profile.document?.documentType ||
      (profile.personType === 'child' ? 'birth_certificate' : 'passport'),
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [conflict, setConflict] = useState(false);
  const pending = useRef<AbortController>(null);
  useEffect(() => () => pending.current?.abort(), []);
  const today = localDate(new Date());

  const submit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending.current || conflict) return;
    const data = new FormData(event.currentTarget);
    const value = (key: string) => {
      const field = data.get(key);
      return typeof field === 'string' ? field.trim() : '';
    };
    const sex = value('sex');
    const updated: PersonProfile = {
      ...profile,
      personType:
        profile.personType ?? (profile.representative ? 'child' : 'adult'),
      name: value('name'),
      dob: value('dob'),
      email: value('email'),
      phone: value('phone'),
      city: value('city'),
      registrationAddress: value('registrationAddress'),
      residenceAddress: value('residenceAddress'),
      sex: sex === 'male' || sex === 'female' ? sex : '',
      document: {
        documentType,
        documentNumber: value('documentNumber'),
        issuedBy: value('issuedBy'),
        issuedAt: value('issuedAt'),
        departmentCode: value('departmentCode'),
        birthPlace: value('birthPlace'),
        birthRecordNumber: value('birthRecordNumber'),
        birthRecordDate: value('birthRecordDate'),
      },
      representative: profile.representative && {
        ...profile.representative,
        name: value('representativeName'),
        relation: value('representativeRelation'),
        phone: value('representativePhone'),
        dob: value('representativeDob'),
        documentNumber: value('representativeDocumentNumber'),
        issuedBy: value('representativeIssuedBy'),
        issuedAt: value('representativeIssuedAt'),
        departmentCode: value('representativeDepartmentCode'),
        address: value('representativeAddress'),
        verified: data.has('representativeVerified'),
      },
    };
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setError('');
    try {
      const saved = await updatePersonProfile(
        card,
        organizationId,
        updated,
        controller.signal,
      );
      if (!controller.signal.aborted) onSaved(saved);
    } catch (reason) {
      if (controller.signal.aborted) return;
      const status = isAxiosError(reason) ? reason.response?.status : undefined;
      setConflict(status === 412);
      setError(
        status === 412
          ? 'Карточку изменили. Откройте свежую версию перед сохранением.'
          : status === 403
            ? 'У вас нет права редактировать карточку.'
            : status === 422
              ? 'Проверьте введённые данные.'
              : 'Не удалось сохранить карточку. Попробуйте ещё раз.',
      );
    } finally {
      pending.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  };

  const textField = (
    name: string,
    label: string,
    value?: string,
    type = 'text',
  ) => (
    <Input
      key={name}
      name={name}
      label={label}
      type={type}
      defaultValue={value}
      maxLength={350}
      min={type === 'date' ? '1900-01-01' : undefined}
      max={type === 'date' ? today : undefined}
    />
  );

  return (
    <form
      className={styles.drawer__body}
      onSubmit={(event) => void submit(event)}
    >
      <fieldset
        className={styles['drawer__form-fields']}
        disabled={busy || conflict}
      >
        <Typography
          component="legend"
          variant="h3"
          className={styles.drawer__subtitle}
        >
          Основные сведения
        </Typography>
        <Input
          name="name"
          label="Фамилия, имя, отчество"
          defaultValue={profile.name}
          required
          pattern=".*\S.*"
          maxLength={180}
        />
        <Input
          name="dob"
          label="Дата рождения"
          type="date"
          defaultValue={profile.dob}
          min="1900-01-01"
          max={today}
          required
        />
        {textField('phone', 'Телефон', profile.phone, 'tel')}
        {textField('email', 'Email', profile.email, 'email')}
        {textField('city', 'Населённый пункт', profile.city)}
        <div className={styles.appeals__field}>
          <Typography
            component="label"
            variant="inherit"
            htmlFor="edit-profile-sex"
            className={styles['appeals__button-label']}
          >
            Пол
          </Typography>
          <select
            id="edit-profile-sex"
            name="sex"
            className={styles.appeals__select}
            defaultValue={profile.sex ?? ''}
          >
            <option className={styles.appeals__option} value="">
              Не указан
            </option>
            <option className={styles.appeals__option} value="female">
              Женский
            </option>
            <option className={styles.appeals__option} value="male">
              Мужской
            </option>
          </select>
        </div>
        {textField(
          'registrationAddress',
          'Адрес регистрации',
          profile.registrationAddress,
        )}
        {textField(
          'residenceAddress',
          'Адрес проживания',
          profile.residenceAddress,
        )}
      </fieldset>
      <fieldset
        className={styles['drawer__form-fields']}
        disabled={busy || conflict}
      >
        <Typography
          component="legend"
          variant="h3"
          className={styles.drawer__subtitle}
        >
          Документ
        </Typography>
        <div className={styles.appeals__field}>
          <Typography
            component="label"
            variant="inherit"
            htmlFor="edit-profile-document"
            className={styles['appeals__button-label']}
          >
            Тип документа
          </Typography>
          <select
            id="edit-profile-document"
            className={styles.appeals__select}
            value={documentType}
            onChange={(event) =>
              setDocumentType(
                event.target.value === 'birth_certificate'
                  ? 'birth_certificate'
                  : 'passport',
              )
            }
          >
            <option className={styles.appeals__option} value="passport">
              Паспорт РФ
            </option>
            <option
              className={styles.appeals__option}
              value="birth_certificate"
            >
              Свидетельство о рождении
            </option>
          </select>
        </div>
        {textField(
          'documentNumber',
          'Серия и номер',
          profile.document?.documentNumber,
        )}
        {textField('issuedBy', 'Кем выдан', profile.document?.issuedBy)}
        {textField(
          'issuedAt',
          'Дата выдачи',
          profile.document?.issuedAt,
          'date',
        )}
        {textField(
          'birthPlace',
          'Место рождения',
          profile.document?.birthPlace,
        )}
        {documentType === 'birth_certificate' ? (
          <>
            {textField(
              'birthRecordNumber',
              'Номер актовой записи',
              profile.document?.birthRecordNumber,
            )}
            {textField(
              'birthRecordDate',
              'Дата актовой записи',
              profile.document?.birthRecordDate,
              'date',
            )}
          </>
        ) : (
          textField(
            'departmentCode',
            'Код подразделения',
            profile.document?.departmentCode,
          )
        )}
      </fieldset>
      {profile.representative && (
        <fieldset
          className={styles['drawer__form-fields']}
          disabled={busy || conflict}
        >
          <Typography
            component="legend"
            variant="h3"
            className={styles.drawer__subtitle}
          >
            Законный представитель
          </Typography>
          <Input
            name="representativeName"
            label="ФИО представителя"
            defaultValue={profile.representative.name}
            required
            maxLength={350}
          />
          <div className={styles.appeals__field}>
            <Typography
              component="label"
              variant="inherit"
              htmlFor="edit-representative-relation"
              className={styles['appeals__button-label']}
            >
              Основание представительства
            </Typography>
            <select
              id="edit-representative-relation"
              name="representativeRelation"
              className={styles.appeals__select}
              defaultValue={profile.representative.relation ?? ''}
              required
            >
              <option className={styles.appeals__option} value="">
                Выберите из списка
              </option>
              {Object.entries(representativeRoles).map(([role, label]) => (
                <option
                  className={styles.appeals__option}
                  value={role}
                  key={role}
                >
                  {label}
                </option>
              ))}
            </select>
          </div>
          {textField(
            'representativePhone',
            'Телефон представителя',
            profile.representative.phone,
            'tel',
          )}
          {textField(
            'representativeDob',
            'Дата рождения представителя',
            profile.representative.dob,
            'date',
          )}
          {textField(
            'representativeDocumentNumber',
            'Паспорт: серия и номер',
            profile.representative.documentNumber,
          )}
          {textField(
            'representativeIssuedBy',
            'Кем выдан паспорт',
            profile.representative.issuedBy,
          )}
          {textField(
            'representativeIssuedAt',
            'Дата выдачи паспорта',
            profile.representative.issuedAt,
            'date',
          )}
          {textField(
            'representativeDepartmentCode',
            'Код подразделения',
            profile.representative.departmentCode,
          )}
          {textField(
            'representativeAddress',
            'Адрес представителя',
            profile.representative.address,
          )}
          <Input
            name="representativeVerified"
            label="Сведения и полномочия представителя проверены"
            type="checkbox"
            required
            defaultChecked={profile.representative.verified}
          />
        </fieldset>
      )}
      {error && (
        <Typography
          role="alert"
          variant="inherit"
          className={styles.appeals__description}
        >
          {error}
        </Typography>
      )}
      <Button
        type={conflict ? 'button' : 'submit'}
        className={styles.appeals__button}
        disabled={busy}
        onClick={conflict ? onRefresh : undefined}
      >
        <Typography
          component="span"
          variant="inherit"
          className={styles['appeals__button-label']}
        >
          {busy
            ? 'Сохраняем…'
            : conflict
              ? 'Открыть свежую версию'
              : 'Сохранить изменения'}
        </Typography>
      </Button>
    </form>
  );
};
