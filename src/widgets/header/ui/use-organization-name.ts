import { useEffect, useState } from 'react';

import { apiClient } from '@/shared/api';

type OrganizationResponse = {
  organization: {
    short_name?: string;
    title?: string;
    full_name?: string;
  };
};

export const useOrganizationName = (organizationId?: number) => {
  const [organization, setOrganization] = useState<{
    id: number;
    name: string | undefined;
  }>();

  useEffect(() => {
    if (!organizationId) return;

    const controller = new AbortController();
    void apiClient
      .get<OrganizationResponse>(`/v2/organizations/${organizationId}`, {
        signal: controller.signal,
      })
      .then(({ data }) => {
        if (controller.signal.aborted) return;
        const profile = data.organization;
        const name =
          profile?.short_name?.trim() ||
          profile?.title?.trim() ||
          profile?.full_name?.trim();
        setOrganization({ id: organizationId, name });
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setOrganization({ id: organizationId, name: undefined });
        }
      });

    return () => controller.abort();
  }, [organizationId]);

  return organization?.id === organizationId ? organization?.name : undefined;
};
