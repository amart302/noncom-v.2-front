import { apiClient } from '@/shared/api';

import type { DraftAttachment } from '../model/person-draft';
import type { PersonOverview } from './person-overview-api';

export type FileCategory = DraftAttachment['category'];

export type PersonFile = {
  id: string;
  category: FileCategory;
  name: string;
  mime: string;
  sizeBytes: number;
  uploadedAt: string;
};

const filesPath = (id: string) =>
  `/v2/beneficiaries/${encodeURIComponent(id)}/files`;

export const getPersonFiles = async (
  id: string,
  organizationId: number,
  signal: AbortSignal,
) => {
  const files = new Map<string, PersonFile>();
  let page = 1;
  let last: number;
  do {
    const { data } = await apiClient.get<{
      items: PersonFile[];
      total: number;
      pageSize: number;
    }>(filesPath(id), {
      params: { organization_id: organizationId, page },
      signal,
    });
    for (const file of data.items) files.set(file.id, file);
    last = Math.ceil(data.total / data.pageSize);
    page += 1;
  } while (page <= last);
  return [...files.values()];
};

export const addPersonFiles = async (
  card: Pick<PersonOverview['card'], 'id' | 'version'>,
  organizationId: number,
  files: DraftAttachment[],
  key: string,
  signal: AbortSignal,
) => {
  const payload = new FormData();
  for (const { file, category } of files) payload.append(category, file);
  const { data } = await apiClient.post<PersonFile[]>(
    filesPath(card.id),
    payload,
    {
      params: { organization_id: organizationId },
      headers: {
        'Content-Type': false,
        'Idempotency-Key': key,
        'If-Match': `"${card.version}"`,
      },
      signal,
    },
  );
  return data;
};

export const getPersonFile = async (
  id: string,
  fileId: string,
  organizationId: number,
  signal: AbortSignal,
  inline = false,
) => {
  const { data } = await apiClient.get<Blob>(
    `${filesPath(id)}/${encodeURIComponent(fileId)}/download`,
    {
      params: { organization_id: organizationId, inline: inline || undefined },
      responseType: 'blob',
      signal,
    },
  );
  return data;
};
