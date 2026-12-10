import { isNewsAttachmentApiPath, type NewsAttachment } from '../api/news-api';

export const readNewsAttachment = (entry: NewsAttachment | string) => {
  if (typeof entry !== 'string') return entry;
  try {
    const value: unknown = JSON.parse(entry);
    return value !== null && typeof value === 'object'
      ? (value as NewsAttachment)
      : undefined;
  } catch {
    return undefined;
  }
};

export const getNewsAttachmentSource = (file?: NewsAttachment) =>
  [file?.path, file?.original, file?.medium, file?.small].find(
    (path) =>
      typeof path === 'string' &&
      (isNewsAttachmentApiPath(path) || /^https?:\/\//i.test(path)),
  );

export const getNewsAttachmentName = (
  file: NewsAttachment | undefined,
  index: number,
) => {
  const name = file?.name || file?.filename;
  return typeof name === 'string' && name.trim()
    ? name
    : `Вложение ${index + 1}`;
};

export const getDownloadName = (disposition: string, fallback: string) => {
  const encoded = /filename\*=(?:utf-8'')?([^;]+)/i.exec(disposition)?.[1];
  if (encoded) {
    try {
      return decodeURIComponent(encoded.trim());
    } catch {
      return fallback;
    }
  }
  return (
    /filename="([^"]+)"/i.exec(disposition)?.[1] ||
    /filename=([^;]+)/i.exec(disposition)?.[1]?.trim() ||
    fallback
  );
};
