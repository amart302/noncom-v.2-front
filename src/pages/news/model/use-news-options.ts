import { useEffect, useState } from 'react';

import {
  getNewsChoices,
  getNewsPartners,
  getNewsRepostTargets,
  type NewsChoice,
  type NewsPartner,
  type NewsRepostTargets,
} from '../api/news-api';

export type NewsOptions = {
  categories?: NewsChoice[];
  projects?: NewsChoice[];
  partners?: NewsPartner[];
  repost?: NewsRepostTargets;
  incomplete: boolean;
};

export const useNewsOptions = (organizationId?: number) => {
  const [attempt, setAttempt] = useState(0);
  const [response, setResponse] = useState<{
    organizationId: number;
    options: NewsOptions;
  }>();

  useEffect(() => {
    if (!organizationId) return;

    const controller = new AbortController();
    const { signal } = controller;

    void Promise.allSettled([
      getNewsChoices('categories', signal),
      getNewsChoices('projects', signal, organizationId),
      getNewsPartners(organizationId, signal),
      getNewsRepostTargets(organizationId, signal),
    ]).then(([categories, projects, partners, repost]) => {
      if (signal.aborted) return;
      setResponse({
        organizationId,
        options: {
          categories:
            categories.status === 'fulfilled' ? categories.value : undefined,
          projects:
            projects.status === 'fulfilled' ? projects.value : undefined,
          partners:
            partners.status === 'fulfilled' ? partners.value : undefined,
          repost: repost.status === 'fulfilled' ? repost.value : undefined,
          incomplete: [categories, projects, partners, repost].some(
            ({ status }) => status === 'rejected',
          ),
        },
      });
    });

    return () => controller.abort();
  }, [organizationId, attempt]);

  return {
    options:
      response?.organizationId === organizationId
        ? response?.options
        : undefined,
    retry: () => setAttempt((value) => value + 1),
  };
};
