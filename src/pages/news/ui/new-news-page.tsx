import { useSession } from '@/features/auth';

import { NewsEditor } from './news-editor';

export const NewNewsPage = () => {
  const { session } = useSession();
  const organizationId =
    session.status === 'authenticated'
      ? session.user.organization_id
      : undefined;

  return <NewsEditor organizationId={organizationId} />;
};
