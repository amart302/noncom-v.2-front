import { apiClient } from '@/shared/api';

export type Relative = {
  id: string;
  name: string;
  relation: string;
  reverse: string;
};

type RelationInput = Pick<Relative, 'relation' | 'reverse'>;
type RelationChange =
  { kind: 'add' | 'edit'; input: RelationInput } | { kind: 'remove' };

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
  version: number;
  createdAt: string;
  fundId: number;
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
  fundId?: number,
) => {
  const { data } = await apiClient.get<{
    items: Appeal[];
    total: number;
    pageSize: number;
  }>(appealsPath(id), {
    params: { organization_id: organizationId, page, fund_id: fundId },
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

const appealPath = (personId: string, appealId: string) =>
  `${appealsPath(personId)}/${encodeURIComponent(appealId)}`;

export const getPersonAppeal = async (
  id: string,
  appealId: string,
  organizationId: number,
  signal: AbortSignal,
) => {
  const { data } = await apiClient.get<Appeal>(appealPath(id, appealId), {
    params: { organization_id: organizationId },
    signal,
  });
  return data;
};

export const updatePersonAppeal = async (
  id: string,
  appeal: Appeal,
  organizationId: number,
  input: AppealInput,
  signal: AbortSignal,
) => {
  const { data } = await apiClient.put<Appeal>(
    appealPath(id, appeal.id),
    input,
    {
      params: { organization_id: organizationId },
      headers: { 'If-Match': `"${appeal.version}"` },
      signal,
    },
  );
  return data;
};

type FundraiserInput = { purpose: string; amountRub: number };
export type AppealFundraiser = FundraiserInput & {
  id: string;
  number: string;
  appealId: string;
  appealTitle: string;
  appealDate: string;
  fundName: string;
  createdAt: string;
  status: string;
};

export const getPersonFundraisers = async (
  id: string,
  organizationId: number,
  page: number,
  signal: AbortSignal,
) => {
  const { data } = await apiClient.get<{
    items: AppealFundraiser[];
    total: number;
    pageSize: number;
  }>(`${personPath(id)}/fundraisers`, {
    params: { organization_id: organizationId, page },
    signal,
  });
  return data;
};

export const createAppealFundraiser = async (
  id: string,
  appealId: string,
  organizationId: number,
  input: FundraiserInput,
  key: string,
  signal: AbortSignal,
) => {
  const { data } = await apiClient.post<AppealFundraiser>(
    `${appealPath(id, appealId)}/fundraisers`,
    input,
    {
      params: { organization_id: organizationId },
      headers: { 'Idempotency-Key': key },
      signal,
    },
  );
  return data;
};

export const getAppealFundraisers = async (
  id: string,
  appealId: string,
  organizationId: number,
  signal: AbortSignal,
) => {
  const items: AppealFundraiser[] = [];
  let page = 1;
  let last: number;
  do {
    const data = await getPersonFundraisers(id, organizationId, page, signal);
    items.push(...data.items.filter((item) => item.appealId === appealId));
    last = Math.ceil(data.total / data.pageSize);
    page += 1;
  } while (page <= last);
  return items;
};

export type PersonProfile = {
  personType?: 'adult' | 'child';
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
  representative?: {
    representativePersonId?: string;
    name: string;
    relation?: string;
    phone?: string;
    dob?: string;
    documentNumber?: string;
    issuedBy?: string;
    issuedAt?: string;
    departmentCode?: string;
    address?: string;
    verified?: boolean;
  };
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

const personPath = (id: string) =>
  `/v2/beneficiaries/${encodeURIComponent(id)}`;

export const changePersonRelation = async (
  card: Pick<PersonOverview['card'], 'id' | 'version'>,
  organizationId: number,
  relativeId: string,
  change: RelationChange,
  signal: AbortSignal,
) => {
  const { data } = await apiClient.request<PersonOverview['card']>({
    url: `${personPath(card.id)}/relatives/${encodeURIComponent(relativeId)}`,
    method: { add: 'post', edit: 'put', remove: 'delete' }[change.kind],
    data:
      change.kind === 'remove'
        ? undefined
        : { ...change.input, verified: true },
    params: { organization_id: organizationId },
    headers: { 'If-Match': `"${card.version}"` },
    signal,
  });
  return data;
};

export const updatePersonProfile = async (
  card: Pick<PersonOverview['card'], 'id' | 'version'>,
  organizationId: number,
  profile: PersonProfile,
  signal: AbortSignal,
) => {
  const { data } = await apiClient.put<PersonOverview['card']>(
    personPath(card.id),
    profile,
    {
      params: { organization_id: organizationId },
      headers: { 'If-Match': `"${card.version}"` },
      signal,
    },
  );
  return data;
};

export type ConversationInput = {
  kind: 'call' | 'meeting' | 'message' | 'note';
  text: string;
};

export type Conversation = ConversationInput & {
  id: string;
  authorName: string;
  createdAt: string;
};

export const getConversations = async (
  id: string,
  organizationId: number,
  page: number,
  signal: AbortSignal,
) => {
  const { data } = await apiClient.get<{
    items: Conversation[];
    total: number;
    pageSize: number;
  }>(`${personPath(id)}/conversations`, {
    params: { organization_id: organizationId, page },
    signal,
  });
  return data;
};

export const addConversation = async (
  id: string,
  organizationId: number,
  input: ConversationInput,
  key: string,
  signal: AbortSignal,
) => {
  await apiClient.post(`${personPath(id)}/conversations`, input, {
    params: { organization_id: organizationId },
    headers: { 'Idempotency-Key': key },
    signal,
  });
};

export type WorkPlan = {
  assignee: string;
  nextStep: string;
  due: string;
  version: number;
};

const workPlanPath = (id: string, appealId: string) =>
  `${appealPath(id, appealId)}/work-plan`;

export const getWorkPlan = async (
  id: string,
  appealId: string,
  organizationId: number,
  signal: AbortSignal,
) => {
  const { data } = await apiClient.get<WorkPlan>(workPlanPath(id, appealId), {
    params: { organization_id: organizationId },
    signal,
  });
  return data;
};

export const saveWorkPlan = async (
  id: string,
  appealId: string,
  organizationId: number,
  input: WorkPlan,
  key: string,
  signal: AbortSignal,
) => {
  const { data } = await apiClient.put<WorkPlan>(
    workPlanPath(id, appealId),
    input,
    {
      params: { organization_id: organizationId },
      headers: { 'Idempotency-Key': key },
      signal,
    },
  );
  return data;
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
  const filesCount = apiClient
    .get<{ total: number }>(`${personPath(id)}/files`, {
      params: { organization_id: organizationId, page: 1 },
      signal,
    })
    .then(({ data }) => data.total);
  const [appeals, fundraisers, files] = await Promise.allSettled([
    getPersonAppeals(id, organizationId, 1, signal).then(({ total }) => total),
    getPersonFundraisers(id, organizationId, 1, signal).then(
      ({ total }) => total,
    ),
    filesCount,
  ]);
  return {
    appeals: appeals.status === 'fulfilled' ? appeals.value : undefined,
    fundraisers:
      fundraisers.status === 'fulfilled' ? fundraisers.value : undefined,
    files: files.status === 'fulfilled' ? files.value : undefined,
  };
};
