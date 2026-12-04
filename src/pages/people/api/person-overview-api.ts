import { apiClient } from '@/shared/api';

export type Relative = { id: string; name: string; relation: string };

export type AppealKind =
  'rehabilitation' | 'travel' | 'care_supplies' | 'other';

export type AppealInput = {
  title: string;
  description: string;
  kind: AppealKind;
};

export type Appeal = AppealInput & {
  id: string;
  number: string;
  createdAt: string;
  fundName: string;
  status: 'new' | 'helped';
  result?: string;
  resultAt?: string;
};

const appealsPath = (id: string) =>
  `/v2/beneficiaries/${encodeURIComponent(id)}/appeals`;

export const getPersonAppeals = async (
  id: string,
  organizationId: number,
  page: number,
  signal: AbortSignal,
) => {
  const { data } = await apiClient.get<{
    items: Appeal[];
    total: number;
    pageSize: number;
  }>(appealsPath(id), {
    params: { organization_id: organizationId, page },
    signal,
  });
  return data;
};

export const createPersonAppeal = async (
  id: string,
  organizationId: number,
  appeal: AppealInput,
  key: string,
  signal: AbortSignal,
) => {
  const { data } = await apiClient.post<Appeal>(appealsPath(id), appeal, {
    params: { organization_id: organizationId },
    headers: { 'Idempotency-Key': key },
    signal,
  });
  return data;
};

export type PersonProfile = {
  name: string;
  dob: string;
  city?: string;
  phone?: string;
  email?: string;
  sex?: 'female' | 'male' | '';
  registrationAddress?: string;
  residenceAddress?: string;
  document?: {
    documentType?: 'passport' | 'birth_certificate' | '';
    documentNumber?: string;
    issuedBy?: string;
    issuedAt?: string;
    departmentCode?: string;
    birthPlace?: string;
    birthRecordNumber?: string;
    birthRecordDate?: string;
  };
  representative?: { name: string };
};

export type PersonOverview = {
  card: {
    id: string;
    number: string;
    version: number;
    originFundName: string;
    updatedAt?: string;
    profile: PersonProfile;
  };
  relatives: Relative[];
  latestOpen: Appeal | null;
  recentHelp: Appeal[];
};

export const getPersonOverview = async (
  id: string,
  organizationId: number,
  signal: AbortSignal,
) => {
  const { data } = await apiClient.get<PersonOverview>(
    `/v2/beneficiaries/${encodeURIComponent(id)}/overview`,
    { params: { organization_id: organizationId }, signal },
  );
  return data;
};

export type PersonHistory = {
  items: {
    seq: number;
    action: string;
    actorName: string;
    fundName: string;
    occurredAt: string;
  }[];
  pageSize: number;
  total: number;
};

export const getPersonHistory = async (
  id: string,
  organizationId: number,
  page: number,
  signal: AbortSignal,
) => {
  const { data } = await apiClient.get<PersonHistory>(
    `/v2/beneficiaries/${encodeURIComponent(id)}/history`,
    { params: { organization_id: organizationId, page }, signal },
  );
  return data;
};

export const getPersonAccess = async (
  organizationId: number,
  signal: AbortSignal,
) => {
  const { data } = await apiClient.get<{ role: 'admin' | 'employee' }>(
    '/v2/beneficiaries/access',
    { params: { organization_id: organizationId }, signal },
  );
  return data.role;
};

export const archivePerson = async (
  card: Pick<PersonOverview['card'], 'id' | 'version'>,
  organizationId: number,
  payload: { number: string; reason: string },
  signal: AbortSignal,
) => {
  await apiClient.post(
    `/v2/beneficiaries/${encodeURIComponent(card.id)}/archive`,
    { ...payload, confirmed: true },
    {
      params: { organization_id: organizationId },
      headers: { 'If-Match': `"${card.version}"` },
      signal,
    },
  );
};

export const getPersonArchiveCounts = async (
  id: string,
  organizationId: number,
  signal: AbortSignal,
) => {
  const count = async (resource: 'files' | 'fundraisers') => {
    const { data } = await apiClient.get<{ total: number }>(
      `/v2/beneficiaries/${encodeURIComponent(id)}/${resource}`,
      { params: { organization_id: organizationId, page: 1 }, signal },
    );
    return data.total;
  };
  const [appeals, fundraisers, files] = await Promise.allSettled([
    getPersonAppeals(id, organizationId, 1, signal).then(({ total }) => total),
    count('fundraisers'),
    count('files'),
  ]);
  return {
    appeals: appeals.status === 'fulfilled' ? appeals.value : undefined,
    fundraisers:
      fundraisers.status === 'fulfilled' ? fundraisers.value : undefined,
    files: files.status === 'fulfilled' ? files.value : undefined,
  };
};
