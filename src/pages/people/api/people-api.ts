import { apiClient } from '@/shared/api';

export type Person = {
  id: string;
  number: string;
  name: string;
  birthDate: string;
  city: string;
  phone?: string;
  fund: string;
  child?: boolean;
  relative?: { name: string; role: string };
  openRequests?: number;
};

export type RegistryFilters = {
  city: string;
  birthDate: string;
  cardType: string;
  requests: string;
  includeRelatives: boolean;
  sort?: 'recent';
  query?: string;
};

type RegistryResponse = {
  page: number;
  pageSize: number;
  total: number;
  totalCards?: number;
  items: {
    id: string;
    number: string;
    name: string;
    dob: string;
    city: string;
    phone: string;
    originFundName: string;
    openAppeals: number;
    relatives?: { name: string; relation: string }[];
  }[];
};

export type RegistryPage = Omit<RegistryResponse, 'items'> & {
  items: Person[];
};

const relationNames: Record<string, string> = {
  mother: 'мать',
  father: 'отец',
  daughter: 'дочь',
  son: 'сын',
  child: 'ребёнок',
  spouse: 'супруг или супруга',
  sister: 'сестра',
  brother: 'брат',
  guardian: 'опекун',
  legal_representative: 'законный представитель',
  ward: 'подопечный',
};

export const getPeopleRegistry = async (
  organizationId: number,
  page: number,
  filters: RegistryFilters,
  signal: AbortSignal,
): Promise<RegistryPage> => {
  const { data } = await apiClient.get<RegistryResponse>('/v2/beneficiaries', {
    signal,
    params: {
      organization_id: organizationId,
      page,
      q: filters.query || undefined,
      city: filters.city || undefined,
      dob: filters.birthDate || undefined,
      person_type: filters.cardType || undefined,
      open: filters.requests ? filters.requests === 'open' : undefined,
      family: filters.includeRelatives,
      sort: filters.sort,
    },
  });

  return {
    ...data,
    items: data.items.map((item) => {
      const relative = item.relatives?.[0];
      return {
        id: item.id,
        number: item.number,
        name: item.name,
        birthDate: item.dob,
        city: item.city,
        phone: item.phone,
        fund: item.originFundName,
        child: filters.cardType === 'child',
        openRequests: item.openAppeals,
        relative: relative && {
          name: relative.name,
          role: relationNames[relative.relation] ?? 'родственная связь',
        },
      };
    }),
  };
};
