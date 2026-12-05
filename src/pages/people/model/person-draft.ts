export const steps = [
  'Основные сведения',
  'Документы и представитель',
  'Связи и файлы',
  'Проверка и сохранение',
];

export const documentLabels = {
  passport: 'Паспорт',
  birth_certificate: 'Свидетельство о рождении',
};

export const relationLabels = {
  mother: 'Мать',
  father: 'Отец',
  daughter: 'Дочь',
  son: 'Сын',
  child: 'Ребёнок',
  spouse: 'Супруг или супруга',
  sister: 'Сестра',
  brother: 'Брат',
  guardian: 'Опекун',
  legal_representative: 'Законный представитель',
  ward: 'Подопечный',
  other: 'Другая связь',
};

export const fileCategories = {
  identity: 'Документ личности',
  medical: 'Медицинский документ',
  consents: 'Согласие',
  other: 'Прочее',
};

export type DraftRelation = {
  id: string;
  name: string;
  relation: string;
  reverse: string;
  verified: boolean;
};

export type DraftAttachment = {
  file: File;
  category: keyof typeof fileCategories;
};

export const attachmentId = (file: File) =>
  `${file.name}:${file.size}:${file.lastModified}`;

export const emptyDraft = {
  child: false,
  name: '',
  birthDate: '',
  phone: '',
  city: '',
  gender: '',
  registeredAddress: '',
  livingAddress: '',
  document: '',
  documentNumber: '',
  issuedBy: '',
  issuedDate: '',
  birthPlace: '',
  departmentCode: '',
  representative: '',
  representativePhone: '',
  representativeRelation: '',
  representativeVerified: false,
  relations: [] as DraftRelation[],
  files: [] as DraftAttachment[],
};

export type PersonDraft = typeof emptyDraft;

export type PersonTextField = {
  [Key in keyof PersonDraft]: PersonDraft[Key] extends string ? Key : never;
}[keyof PersonDraft];

export const getDocumentType = (draft: PersonDraft) => {
  if (draft.document === 'passport' || draft.document === 'birth_certificate') {
    return draft.document;
  }
  return draft.child ? 'birth_certificate' : 'passport';
};

export const getDocument = (draft: PersonDraft) =>
  documentLabels[getDocumentType(draft)];
