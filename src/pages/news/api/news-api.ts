import { isAxiosError } from 'axios';

import { apiClient } from '@/shared/api';

export type NewsPhoto = {
  type: string;
  path?: string;
  small?: string;
  medium?: string;
  original?: string;
};

export type NewsAttachment = NewsPhoto & { name?: string; filename?: string };
export type NewsMedia = (NewsAttachment | string)[];
export type NewsChoice = { id: number; title: string };
export type NewsPartner = { partner_id: number; title?: string };
export type NewsRepostTargets = {
  vk?: { value: string; title: string }[] | null;
  telegram?: { value: string; title: string } | null;
};

export type News = {
  id: number;
  organization_id: number;
  org_name?: string;
  title: string;
  preview: string;
  text?: string;
  date: string;
  status: 'draft' | 'published';
  planned_at?: string;
  planned_date?: string;
  photo?: NewsPhoto | null;
  cat_id?: number;
  project_id?: number;
  media?: NewsMedia | null;
  tags?: { id: number; route_name: string; value: string }[];
  partners?: (NewsPartner | number)[];
  fields?: unknown;
  is_system?: boolean;
  on_main_page?: boolean;
  vk_targets?: string[];
  tg_repost?: boolean;
};

export type NewsDocument = { item: News; etag?: string };
export type NewsContent = {
  title: string;
  preview: string;
  text: string;
  photo?: NewsPhoto | null;
  cat_id?: number;
  project_id?: number;
  media?: NewsMedia | null;
  on_main_page?: boolean;
  is_public?: boolean;
  planned_date?: string;
  vk_targets?: string[];
  tg_repost?: boolean;
  partners?: number[];
};

type NewsList = { items: News[]; next_before_id: number | null };
export const maxNewsFileSize = 32 * 1024 * 1024;
const uploadedPhotoPath =
  /^\/api\/v2\/news\/files\/([a-f0-9]{32})\/(small|medium|original|file)$/;

export const uploadNewsFile = async (
  organizationId: number,
  file: File,
  path: '/files/photos' | '/files/media',
) => {
  const payload = new FormData();
  payload.set('organization_id', String(organizationId));
  payload.set('path', path);
  payload.set('file', file);
  const { data } = await apiClient.post<NewsPhoto>('/v2/news/files', payload, {
    headers: { 'Content-Type': false },
  });
  return data;
};

export const discardNewsFile = async (photo: NewsPhoto) => {
  const id = uploadedPhotoPath.exec(photo.original ?? photo.path ?? '')?.[1];
  if (id) await apiClient.delete(`/v2/news/files/${id}`);
};

export const getNewsChoices = async (
  resource: 'categories' | 'projects',
  signal: AbortSignal,
  organizationId?: number,
) => {
  const { data } = await apiClient.get<{ items: NewsChoice[] | null }>(
    `/v2/news/${resource}`,
    {
      params: { organization_id: organizationId },
      signal,
    },
  );
  return data.items ?? [];
};

export const getNewsRepostTargets = async (
  organizationId: number,
  signal: AbortSignal,
) => {
  const { data } = await apiClient.get<NewsRepostTargets>(
    '/v2/news/repost-targets',
    {
      params: { organization_id: organizationId },
      signal,
    },
  );
  return data;
};

export const getNewsPartners = async (
  organizationId: number,
  signal: AbortSignal,
) => {
  const { data } = await apiClient.get<{ items: NewsPartner[] | null }>(
    '/v2/partners',
    {
      params: { organization_id: organizationId, scope: 'public' },
      signal,
    },
  );
  return data.items ?? [];
};

export const isNewsAttachmentApiPath = (path: string) =>
  uploadedPhotoPath.test(path);

export const downloadNewsAttachment = async (
  path: string,
  signal: AbortSignal,
) => {
  const { data, headers } = await apiClient.get<Blob>(
    path.slice('/api'.length),
    {
      responseType: 'blob',
      signal,
    },
  );
  const disposition: unknown = headers['content-disposition'];
  return {
    data,
    disposition: typeof disposition === 'string' ? disposition : '',
  };
};

export const isNewsCoverApiPath = (path: string) =>
  (uploadedPhotoPath.test(path) && !path.endsWith('/file')) ||
  path.startsWith('/api/v2/sites/starter-image?');

export const getNewsCover = async (path: string, signal: AbortSignal) => {
  const { data } = await apiClient.get<Blob>(path.slice('/api'.length), {
    responseType: 'blob',
    signal,
  });
  return data;
};

export const listNews = async (
  organizationId: number | undefined,
  categoryId: number | undefined,
  beforeId: number | undefined,
  signal: AbortSignal,
) => {
  const request = (scope: 'manage' | 'public') =>
    apiClient.get<NewsList>('/v2/news', {
      params: {
        organization_id: organizationId,
        cat_id: categoryId,
        before_id: beforeId,
        limit: 12,
        scope,
      },
      signal,
    });

  if (organizationId) {
    try {
      const { data } = await request('manage');
      return { ...data, canCreate: true };
    } catch (error) {
      if (!isAxiosError(error) || error.response?.status !== 403) throw error;
    }
  }

  const { data } = await request('public');
  return { ...data, canCreate: false };
};

export const getFeaturedNews = async (
  organizationId: number | undefined,
  categoryId: number | undefined,
  signal: AbortSignal,
) => {
  const { data } = await apiClient.get<NewsList>('/v2/news', {
    params: {
      organization_id: organizationId,
      cat_id: categoryId,
      on_main_page: organizationId ? undefined : true,
      limit: organizationId ? 12 : 1,
      scope: 'public',
    },
    signal,
  });
  return data.items.find(({ on_main_page }) => on_main_page) ?? data.items[0];
};

const newsPath = (id: string | number) => `/v2/news/${encodeURIComponent(id)}`;

const getNews = async (
  id: string,
  manage: boolean,
  signal: AbortSignal,
): Promise<NewsDocument> => {
  const { data, headers } = await apiClient.get<News>(newsPath(id), {
    params: { scope: manage ? 'manage' : 'public' },
    signal,
  });
  const etag: unknown = headers.etag;
  return {
    item: data,
    etag: manage && typeof etag === 'string' ? etag : undefined,
  };
};

export const readNews = async (
  id: string,
  edit: boolean,
  signal: AbortSignal,
) => {
  try {
    return await getNews(id, true, signal);
  } catch (error) {
    const status = isAxiosError(error) ? error.response?.status : undefined;
    if (edit || (status !== 403 && status !== 404)) throw error;
    return getNews(id, false, signal);
  }
};

export const createNews = async (
  payload: NewsContent & { organization_id: number; is_public: boolean },
) => {
  const { data } = await apiClient.post<News>('/v2/news', payload);
  return data;
};

export const updateNews = async (
  { item, etag }: NewsDocument & { etag: string },
  content: NewsContent,
) => {
  const { data } = await apiClient.put<News>(
    newsPath(item.id),
    {
      cat_id: item.cat_id,
      project_id: item.project_id,
      media: item.media,
      fields: item.fields,
      is_system: item.is_system,
      on_main_page: item.on_main_page,
      vk_targets: item.vk_targets,
      tg_repost: item.tg_repost,
      ...content,
    },
    { headers: { 'If-Match': etag } },
  );
  return data;
};

export const deleteNews = async (
  id: number,
  etag: string,
  signal: AbortSignal,
) => {
  await apiClient.delete(newsPath(id), {
    headers: { 'If-Match': etag },
    signal,
  });
};

export const getNewsHref = (item: News) =>
  `/#news/${item.id}${getNewsStatus(item) === 'Опубликовано' ? '' : '?scope=manage'}`;

export const getNewsStatus = (item: News) => {
  if (item.status === 'draft') return 'Черновик';
  if (item.planned_at && Date.parse(item.planned_at) > Date.now()) {
    return 'Запланировано';
  }
  return 'Опубликовано';
};
