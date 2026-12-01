export const steps = [
  'Основные сведения',
  'Документы и представитель',
  'Связи и файлы',
  'Проверка и сохранение',
];

export const demoFund = 'Вымышленные данные';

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
  relatedIds: [] as string[],
  files: [] as File[],
};

export type PersonDraft = typeof emptyDraft;

export function getDocument(draft: PersonDraft) {
  return (
    draft.document || (draft.child ? 'Свидетельство о рождении' : 'Паспорт РФ')
  );
}
