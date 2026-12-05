import { isAxiosError } from 'axios';
import { useEffect, useState } from 'react';

import {
  type Appeal,
  getPersonOverview,
  type PersonOverview,
} from '../api/person-overview-api';

type OverviewState =
  | { status: 'loading' }
  | { status: 'ready'; data: PersonOverview }
  | { status: 'error'; message: string; retryable: boolean };

export const usePersonOverview = (id: string, organizationId: number) => {
  const [state, setState] = useState<OverviewState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    void getPersonOverview(id, organizationId, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) setState({ status: 'ready', data });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const status = isAxiosError(error) ? error.response?.status : undefined;
        setState({
          status: 'error',
          retryable: status !== 403 && status !== 404,
          message:
            status === 404
              ? 'Карточка подопечного не найдена.'
              : status === 403
                ? 'У вас нет доступа к этой карточке.'
                : 'Не удалось загрузить карточку.',
        });
      });

    return () => controller.abort();
  }, [attempt, id, organizationId]);

  const retry = () => {
    setState({ status: 'loading' });
    setAttempt((current) => current + 1);
  };

  const replaceCard = (
    card: PersonOverview['card'],
    relatives?: PersonOverview['relatives'],
  ) => {
    setState((current) =>
      current.status === 'ready'
        ? {
            status: 'ready',
            data: {
              ...current.data,
              card,
              relatives: relatives ?? current.data.relatives,
            },
          }
        : current,
    );
  };

  const replaceAppeal = (appeal: Appeal) => {
    setState((current) => {
      if (current.status !== 'ready') return current;
      const { latestOpen, recentHelp } = current.data;
      return {
        status: 'ready',
        data: {
          ...current.data,
          latestOpen: latestOpen?.id === appeal.id ? appeal : latestOpen,
          recentHelp: recentHelp.map((item) =>
            item.id === appeal.id ? appeal : item,
          ),
        },
      };
    });
  };

  return { state, retry, replaceCard, replaceAppeal };
};
