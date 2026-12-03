import {
  type PersonDraft,
  type PersonTextField,
  relationLabels,
} from './person-draft';

type ValidationField =
  PersonTextField | 'representativeVerified' | 'relations' | 'files';
export type PersonErrors = Partial<Record<ValidationField, string>>;

const fieldSteps: readonly (readonly ValidationField[])[] = [
  [
    'name',
    'birthDate',
    'phone',
    'city',
    'gender',
    'registeredAddress',
    'livingAddress',
  ],
  [
    'document',
    'documentNumber',
    'issuedBy',
    'issuedDate',
    'birthPlace',
    'departmentCode',
    'representative',
    'representativePhone',
    'representativeRelation',
    'representativeVerified',
  ],
  ['relations', 'files'],
];

const optionalText: PersonTextField[] = [
  'phone',
  'city',
  'registeredAddress',
  'livingAddress',
  'documentNumber',
  'issuedBy',
  'birthPlace',
  'departmentCode',
];

export const fileLimit = 20 * 1024 * 1024;
const uploadLimit = 60 * 1024 * 1024;

const invalidText = (value: string, limit: number) =>
  [...value].length > limit || /\p{Cc}/u.test(value.replace(/[\n\t]/g, ''));

export const localDate = (date: Date) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');

const validDate = (value: string, today: string) => {
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    value < '1900-01-01' ||
    value > today
  )
    return false;
  const date = new Date(`${value}T00:00:00Z`);
  return (
    Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
};

export const reasonForFiles = (files: PersonDraft['files']) => {
  if (files.length > 20) return 'Можно прикрепить не более 20 файлов.';
  if (files.some(({ file }) => !file.size || file.size > fileLimit)) {
    return 'Каждый файл должен быть непустым и весить не больше 20 МБ.';
  }
  if (
    files.some(
      ({ file }) =>
        [...file.name].length > 255 || ['.', '..'].includes(file.name.trim()),
    )
  ) {
    return 'Имя файла должно содержать от 1 до 255 символов.';
  }
  if (files.reduce((size, { file }) => size + file.size, 0) >= uploadLimit) {
    return 'Общий размер файлов должен быть меньше 60 МБ.';
  }
};

export const validatePerson = (draft: PersonDraft): PersonErrors => {
  const errors: PersonErrors = {};
  const today = localDate(new Date());
  const name = draft.name.trim().replace(/\s+/gu, ' ');
  if (!name || invalidText(name, 180))
    errors.name = 'Введите ФИО длиной от 1 до 180 символов.';
  if (!validDate(draft.birthDate, today))
    errors.birthDate = 'Укажите дату рождения с 1900 года по сегодняшний день.';
  if (draft.issuedDate && !validDate(draft.issuedDate, today))
    errors.issuedDate = 'Укажите дату выдачи с 1900 года по сегодняшний день.';
  if (draft.gender && !['female', 'male'].includes(draft.gender))
    errors.gender = 'Выберите пол из списка.';
  if (
    draft.document &&
    !['passport', 'birth_certificate'].includes(draft.document)
  )
    errors.document = 'Выберите вид документа из списка.';
  for (const field of optionalText) {
    if (invalidText(draft[field].trim(), 350))
      errors[field] = 'Введите до 350 символов без управляющих знаков.';
  }
  if (draft.phone.trim() && !/[0-9]/.test(draft.phone))
    errors.phone = 'Укажите хотя бы одну цифру в номере телефона.';

  if (draft.child) {
    if (
      !draft.representative.trim() ||
      invalidText(draft.representative.trim(), 350)
    ) {
      errors.representative =
        'Введите ФИО представителя длиной от 1 до 350 символов.';
    }
    if (invalidText(draft.representativePhone.trim(), 350)) {
      errors.representativePhone =
        'Введите до 350 символов без управляющих знаков.';
    }
    if (
      !['mother', 'father', 'guardian', 'legal_representative'].includes(
        draft.representativeRelation,
      )
    ) {
      errors.representativeRelation =
        'Выберите, кем представитель приходится ребёнку.';
    }
    if (!draft.representativeVerified)
      errors.representativeVerified =
        'Подтвердите проверку данных представителя.';
  }

  if (
    draft.relations.some(
      ({ id, relation, reverse, verified }) =>
        !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id) ||
        !Object.hasOwn(relationLabels, relation) ||
        !Object.hasOwn(relationLabels, reverse) ||
        !verified,
    )
  ) {
    errors.relations =
      'Укажите вид каждой связи в обе стороны и подтвердите её.';
  }
  const fileError = reasonForFiles(draft.files);
  if (fileError) errors.files = fileError;
  return errors;
};

export const findInvalidStep = (errors: PersonErrors, lastStep: number) =>
  fieldSteps.findIndex(
    (fields, step) => step <= lastStep && fields.some((field) => errors[field]),
  );
