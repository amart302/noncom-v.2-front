import { useEffect, useState } from 'react';

import { getNewsCover, isNewsCoverApiPath } from '../api/news-api';

type NewsCoverProps = {
  source?: string;
  className: string;
  alt?: string;
};

export const NewsCover = ({ source, className, alt = '' }: NewsCoverProps) => {
  const [loaded, setLoaded] = useState<{ source: string; url: string }>();
  const [broken, setBroken] = useState<string>();
  const apiSource = source && isNewsCoverApiPath(source) ? source : undefined;

  useEffect(() => {
    if (!apiSource) return;

    const controller = new AbortController();
    let url: string | undefined;
    void getNewsCover(apiSource, controller.signal)
      .then((blob) => {
        if (controller.signal.aborted || !blob.type.startsWith('image/'))
          return;
        url = URL.createObjectURL(blob);
        setLoaded({ source: apiSource, url });
      })
      .catch(() => undefined);

    return () => {
      controller.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [apiSource]);

  const src = apiSource
    ? loaded?.source === apiSource
      ? loaded.url
      : undefined
    : source && /^https?:\/\//i.test(source)
      ? source
      : undefined;

  if (!src || broken === src) return null;

  return (
    <img
      className={className}
      src={src}
      alt={alt}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setBroken(src)}
    />
  );
};
