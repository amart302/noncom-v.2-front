import { isAxiosError } from 'axios';

import { apiClient } from '@/shared/api';

import {
  type DraftAttachment,
  getDocumentType,
  type PersonDraft,
} from '../model/person-draft';

export type DuplicateReview = {
  duplicateReview: string;
  candidates: {
    id: string;
    number: string;
    name: string;
    dob: string;
    reasons: string[];
  }[];
};

const toProfile = (draft: PersonDraft) => ({
  personType: draft.child ? 'child' : 'adult',
  name: draft.name.trim().replace(/\s+/gu, ' '),
  dob: draft.birthDate,
  phone: draft.phone.trim(),
  city: draft.city.trim(),
  sex: draft.gender,
  registrationAddress: draft.registeredAddress.trim(),
  residenceAddress: draft.livingAddress.trim(),
  document: {
    documentType: getDocumentType(draft),
    documentNumber: draft.documentNumber.trim(),
    issuedBy: draft.issuedBy.trim(),
    issuedAt: draft.issuedDate,
    birthPlace: draft.birthPlace.trim(),
    departmentCode: draft.departmentCode.trim(),
  },
  representative: draft.child
    ? {
        name: draft.representative.trim(),
        relation: draft.representativeRelation,
        phone: draft.representativePhone.trim(),
        verified: draft.representativeVerified,
      }
    : undefined,
});

export const getPersonReview = async (
  organizationId: number,
  draft: PersonDraft,
  signal: AbortSignal,
) => {
  const { data } = await apiClient.post<DuplicateReview>(
    '/v2/beneficiaries/duplicates',
    toProfile(draft),
    {
      params: { organization_id: organizationId },
      signal,
    },
  );
  if (
    !Array.isArray(data?.candidates) ||
    typeof data.duplicateReview !== 'string'
  ) {
    throw new Error('Invalid duplicate review response');
  }
  return data;
};

export const serializePersonCard = (
  draft: PersonDraft,
  duplicateReview?: string,
) =>
  JSON.stringify({
    profile: toProfile(draft),
    duplicateReview,
    relations: draft.relations.map(({ id, relation, reverse, verified }) => ({
      id,
      relation,
      reverse,
      verified,
    })),
  });

export const createPersonCard = async (
  organizationId: number,
  card: string,
  files: DraftAttachment[],
  key: string,
  signal: AbortSignal,
) => {
  let payload: string | FormData = card;
  if (files.length) {
    payload = new FormData();
    payload.append('card', card);
    for (const { file, category } of files) payload.append(category, file);
  }
  const { data } = await apiClient.post<{ id: string; number: string }>(
    '/v2/beneficiaries',
    payload,
    {
      params: { organization_id: organizationId },
      headers: {
        'Idempotency-Key': key,
        'Content-Type': files.length ? false : 'application/json',
      },
      signal,
    },
  );
  if (!data?.id || !data.number) throw new Error('Invalid card response');
  return data;
};

export const readDuplicateReview = (error: unknown) => {
  if (isAxiosError<DuplicateReview & { code?: string }>(error)) {
    const data = error.response?.data;
    if (
      error.response?.status === 409 &&
      data?.code === 'duplicate_review_required' &&
      Array.isArray(data.candidates) &&
      data.duplicateReview
    )
      return data;
  }
};

export const getPersonRequestError = (error: unknown) => {
  if (!isAxiosError<{ code?: string }>(error))
    return 'Сервер вернул неожиданный ответ. Попробуйте ещё раз.';
  const status = error.response?.status;
  const code = error.response?.data?.code;
  if (status === 401) return 'Сессия истекла. Войдите снова.';
  if (status === 403)
    return 'У вас нет доступа к созданию карточки для этой организации.';
  if (status === 413)
    return 'Превышен допустимый размер файла или всего пакета.';
  if (status === 429) return 'Слишком много запросов. Попробуйте чуть позже.';
  if (code === 'invalid_file_or_manifest')
    return 'Сервер не принял вложения. Проверьте формат и содержимое файлов.';
  if (status === 404) return 'Одна из связанных карточек уже недоступна.';
  if (status === 422)
    return 'Сервер отклонил введённые данные. Проверьте поля и связанные карточки.';
  if (status === 409)
    return 'Не удалось сохранить карточку из-за конфликта. Проверьте реестр перед повторной отправкой.';
  return 'Не удалось выполнить запрос. Попробуйте ещё раз.';
};
