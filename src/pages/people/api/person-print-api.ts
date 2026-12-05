import { apiClient } from '@/shared/api';

export type PersonPrintTemplate = {
  id: string;
  name: string;
  version: string;
  approvedAt?: string;
  approvedBy?: string;
  placeholders: string[];
};

export type PersonPrintDocument = PersonPrintTemplate & {
  body: string;
};

const beneficiariesPath = '/v2/beneficiaries';

export const getPersonPrintTemplates = async (
  organizationId: number,
  signal: AbortSignal,
) => {
  const { data } = await apiClient.get<PersonPrintTemplate[]>(
    `${beneficiariesPath}/document-templates`,
    { params: { organization_id: organizationId }, signal },
  );
  return data;
};

export const preparePersonPrintDocument = async (
  personId: string,
  organizationId: number,
  template: Pick<PersonPrintTemplate, 'id' | 'version'>,
  signal: AbortSignal,
) => {
  const { data } = await apiClient.post<PersonPrintDocument>(
    `${beneficiariesPath}/${encodeURIComponent(personId)}/print`,
    { templateId: template.id, templateVersion: template.version },
    { params: { organization_id: organizationId }, signal },
  );
  if (!data.approvedAt || typeof data.body !== 'string' || !data.body.trim()) {
    throw new Error('Empty or unapproved print document');
  }
  return data;
};
