import { isAxiosError } from 'axios';
import {
  type Dispatch,
  type SetStateAction,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Outlet } from 'react-router';

import { useSession } from '@/features/auth';

import {
  getPeopleRegistry,
  type Person,
  type RegistryFilters,
  type RegistryPage,
} from '../api/people-api';
import { createPersonCard } from '../api/person-create-api';
import { emptyDraft, type PersonDraft } from '../model/person-draft';

type RegistryState =
  | { status: 'loading' }
  | { status: 'ready'; data: RegistryPage }
  | { status: 'error'; message: string; retryable: boolean };

const initialFilters: RegistryFilters = {
  city: '',
  birthDate: '',
  cardType: '',
  requests: '',
  includeRelatives: true,
};

export type PeopleWorkspaceContext = {
  people: Person[];
  organizationId?: number;
  createdNumber?: string;
  registry: RegistryState;
  filters: RegistryFilters;
  updateFilters: (changes: Partial<RegistryFilters>) => void;
  page: number;
  setPage: (page: number) => void;
  reload: () => void;
  draft: PersonDraft;
  setDraft: Dispatch<SetStateAction<PersonDraft>>;
  saveDraft: (
    card: string,
    signal: AbortSignal,
  ) => Promise<{ id: string; number: string }>;
  completeDraft: (number: string) => void;
};

export const PeopleWorkspace = () => {
  const { session } = useSession();
  const organizationId =
    session.status === 'authenticated'
      ? session.user.organization_id
      : undefined;
  const [registry, setRegistry] = useState<RegistryState>({
    status: 'loading',
  });
  const [filters, setFilters] = useState(initialFilters);
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const [draft, setDraft] = useState(emptyDraft);
  const [createdNumber, setCreatedNumber] = useState<string>();
  const saveAttempt = useRef<{
    card: string;
    files: PersonDraft['files'];
    key: string;
  }>(null);

  useEffect(() => {
    if (!organizationId) {
      setRegistry({
        status: 'error',
        message: 'В вашем аккаунте не указана организация.',
        retryable: false,
      });
      return;
    }

    const controller = new AbortController();
    setRegistry({ status: 'loading' });
    void getPeopleRegistry(organizationId, page, filters, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        const lastPage = Math.max(1, Math.ceil(data.total / data.pageSize));
        if (page > lastPage) {
          setPage(lastPage);
          return;
        }
        setRegistry({ status: 'ready', data });
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const status = isAxiosError(error) ? error.response?.status : undefined;
        setRegistry({
          status: 'error',
          message:
            status === 403
              ? 'У вашей организации нет доступа к базе подопечных.'
              : 'Не удалось загрузить базу подопечных.',
          retryable: status !== 403,
        });
      });

    return () => controller.abort();
  }, [organizationId, filters, page, revision]);

  const updateFilters = useCallback((changes: Partial<RegistryFilters>) => {
    setFilters((current) => ({ ...current, ...changes }));
    setPage(1);
  }, []);

  const reload = () => setRevision((current) => current + 1);
  const people = registry.status === 'ready' ? registry.data.items : [];

  const saveDraft = async (card: string, signal: AbortSignal) => {
    if (!organizationId) throw new Error('Missing organization');
    let attempt = saveAttempt.current;
    if (attempt?.card !== card || attempt.files !== draft.files) {
      attempt = { card, files: draft.files, key: crypto.randomUUID() };
      saveAttempt.current = attempt;
    }
    return createPersonCard(
      organizationId,
      card,
      draft.files,
      attempt.key,
      signal,
    );
  };

  const completeDraft = (number: string) => {
    saveAttempt.current = null;
    setDraft(emptyDraft);
    setCreatedNumber(number);
    setPage(1);
    setFilters({ ...initialFilters, sort: 'recent' });
  };

  return (
    <Outlet
      context={
        {
          people,
          organizationId,
          createdNumber,
          registry,
          filters,
          updateFilters,
          page,
          setPage,
          reload,
          draft,
          setDraft,
          saveDraft,
          completeDraft,
        } satisfies PeopleWorkspaceContext
      }
    />
  );
};
