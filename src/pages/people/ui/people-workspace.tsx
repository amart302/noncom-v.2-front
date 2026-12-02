import { type Dispatch, type SetStateAction, useState } from 'react';
import { Outlet } from 'react-router';

import { demoPeople, type Person } from './demo-people';
import { demoFund, emptyDraft, type PersonDraft } from './person-draft';

export type PeopleWorkspaceContext = {
  people: Person[];
  draft: PersonDraft;
  setDraft: Dispatch<SetStateAction<PersonDraft>>;
  saveDraft: () => void;
};

export function PeopleWorkspace() {
  const [people, setPeople] = useState(demoPeople);
  const [draft, setDraft] = useState(emptyDraft);

  const saveDraft = () => {
    setPeople((current) => [
      ...current,
      {
        id: `БП-${String(129 + current.length).padStart(5, '0')}`,
        name: draft.name.trim(),
        birthDate: draft.birthDate,
        city: draft.city.trim(),
        phone: draft.phone.trim(),
        fund: demoFund,
        child: draft.child,
        relative: draft.representative.trim()
          ? {
              name: draft.representative.trim(),
              role: 'законный представитель',
            }
          : undefined,
        details: draft,
      },
    ]);
    setDraft(emptyDraft);
  };

  return (
    <Outlet
      context={
        { people, draft, setDraft, saveDraft } satisfies PeopleWorkspaceContext
      }
    />
  );
}
