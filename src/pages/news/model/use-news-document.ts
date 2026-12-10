import { isAxiosError } from 'axios';
import { useEffect, useState } from 'react';

import { type NewsDocument, readNews } from '../api/news-api';

type DocumentState =
  | { status: 'ready'; document: NewsDocument }
  | { status: 'not-found' | 'error' };

export const useNewsDocument = (id: string, edit = false) => {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{
    id: string;
    attempt: number;
    state: DocumentState;
  }>();
  const state =
    result?.id === id && result.attempt === attempt ? result.state : undefined;

  useEffect(() => {
    const controller = new AbortController();
    void readNews(id, edit, controller.signal)
      .then((document) => {
        if (!controller.signal.aborted) {
          setResult({ id, attempt, state: { status: 'ready', document } });
        }
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const status = isAxiosError(error) ? error.response?.status : undefined;
        setResult({
          id,
          attempt,
          state: {
            status: status === 403 || status === 404 ? 'not-found' : 'error',
          },
        });
      });
    return () => controller.abort();
  }, [id, edit, attempt]);

  return { state, reload: () => setAttempt((value) => value + 1) };
};
