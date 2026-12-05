import { type KeyboardEvent, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router';

import { Button, Typography } from '@/shared/ui';

import type { FileCategory, PersonFile } from '../api/person-files-api';
import {
  type Appeal,
  type AppealFundraiser,
  getPersonAccess,
  getWorkPlan,
  type PersonOverview as OverviewData,
  type Relative,
  type WorkPlan,
} from '../api/person-overview-api';
import type { PersonPrintTemplate } from '../api/person-print-api';
import arrowUrl from '../assets/arrow.svg';
import calendarUrl from '../assets/calendar.svg';
import cardUrl from '../assets/card.svg';
import checkUrl from '../assets/check.svg';
import chevronUrl from '../assets/chevron.svg';
import closeUrl from '../assets/close.svg';
import editUrl from '../assets/edit.svg';
import heartUrl from '../assets/heart.svg';
import historyUrl from '../assets/history.svg';
import locationUrl from '../assets/location.svg';
import lockUrl from '../assets/lock.svg';
import personUrl from '../assets/person.svg';
import phoneUrl from '../assets/phone.svg';
import plusUrl from '../assets/plus.svg';
import { displayDate } from '../model/person-date';
import { relationLabels } from '../model/person-draft';
import { maskPhone } from '../model/person-phone';
import { usePersonOverview } from '../model/use-person-overview';
import type { PeopleWorkspaceContext } from './people-workspace';
import { PersonConversations, PersonWorkPlanForm } from './person-activity';
import { NewAppealFundraiser } from './person-appeal-fundraiser';
import {
  AppealDetails,
  AppealRows,
  PersonAppealForm,
  PersonAppeals,
} from './person-appeals';
import { PersonArchiveForm } from './person-archive-form';
import { PersonEditForm } from './person-edit-form';
import {
  PersonFilePreview,
  PersonFiles,
  PersonFilesUpload,
} from './person-files';
import { FundraiserDetails, PersonFundraisers } from './person-fundraisers';
import { PersonHistoryPanel } from './person-history-panel';
import styles from './person-overview-page.module.scss';
import { PersonPersonalData } from './person-personal-data';
import {
  PersonPrintDocuments,
  PersonPrintPreview,
} from './person-print-documents';
import { PersonRelationsForm } from './person-relations-form';

const pageDate = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'long' });
const nameParts = (name: string) =>
  name.trim().split(/\s+/).slice(0, 2).reverse();
const shortName = (name: string) => nameParts(name).join(' ');
const initials = (name: string) =>
  nameParts(name)
    .map((part) => part[0])
    .join('')
    .toLocaleUpperCase('ru');
const relationName = (relation: string) =>
  Object.hasOwn(relationLabels, relation)
    ? relationLabels[relation as keyof typeof relationLabels].toLocaleLowerCase(
        'ru',
      )
    : 'связанная карточка';
const tabs = [
  'Обзор',
  'Личные данные',
  'Родственники',
  'Обращения',
  'Файлы',
  'Документы для печати',
  'Сборы',
  'История изменений',
] as const;
type Section = (typeof tabs)[number];

type AppealDrawer = {
  kind: 'appeal';
  appeal: Appeal;
  fromList?: boolean;
  createdFundraiser?: AppealFundraiser;
  fromFundraiser?: AppealFundraiser;
};

type DrawerSelection =
  | { kind: 'relative'; relative: Relative }
  | { kind: 'file-preview'; file: PersonFile }
  | { kind: 'file-upload'; category: FileCategory }
  | { kind: 'print-preview'; template: PersonPrintTemplate }
  | { kind: 'fundraiser'; fundraiser: AppealFundraiser; parent?: AppealDrawer }
  | AppealDrawer
  | {
      kind: 'appeal-edit' | 'appeal-fundraiser' | 'appeal-report';
      parent: AppealDrawer;
    }
  | {
      kind: 'edit';
      card: OverviewData['card'];
      printTemplate?: PersonPrintTemplate;
    }
  | {
      kind: 'work-plan';
      appealId: string;
      plan: WorkPlan;
      parent?: AppealDrawer;
    }
  | { kind: 'relations' | 'new-appeal' | 'archive' };

const drawerTitles: Record<DrawerSelection['kind'], string> = {
  relative: 'Связанная карточка',
  'file-preview': 'Предпросмотр файла',
  'file-upload': 'Загрузка файлов',
  'print-preview': 'Документ для печати',
  fundraiser: 'Сбор',
  appeal: 'Обращение',
  'appeal-edit': 'Редактирование обращения',
  'appeal-fundraiser': 'Создание сбора',
  'appeal-report': 'Отчёты',
  relations: 'Семейные связи',
  edit: 'Редактирование карточки',
  'work-plan': 'Настроить работу',
  archive: 'Удаление карточки',
  'new-appeal': 'Новое обращение',
};

const ConnectionBadge = () => (
  <Typography component="span" variant="inherit" className={styles.badge}>
    <img className={styles.badge__icon} src={checkUrl} alt="" />
    Связь подтверждена сотрудником
  </Typography>
);

const RelativeCard = ({
  relative,
  onClick,
}: {
  relative: Relative;
  onClick: () => void;
}) => (
  <Button
    variant="ghost"
    size="none"
    className={styles.family__card}
    onClick={onClick}
  >
    <Typography
      component="span"
      variant="inherit"
      aria-hidden="true"
      className={styles.family__avatar}
    >
      {initials(relative.name)}
    </Typography>
    <span className={styles.family__copy}>
      <Typography
        component="span"
        variant="inherit"
        className={styles.family__name}
      >
        {shortName(relative.name)}
      </Typography>
      <Typography
        component="span"
        variant="inherit"
        className={styles.family__relation}
      >
        {relationName(relative.relation)}
      </Typography>
      <ConnectionBadge />
    </span>
    <img className={styles.family__chevron} src={chevronUrl} alt="" />
  </Button>
);

const LoadError = ({
  message,
  retry,
}: {
  message: string;
  retry?: () => void;
}) => (
  <div className={styles.feedback}>
    <Typography
      variant="inherit"
      role="alert"
      className={styles.feedback__text}
    >
      {message}
    </Typography>
    {retry && (
      <Button
        variant="outline"
        className={styles.feedback__button}
        onClick={retry}
      >
        <Typography
          component="span"
          variant="inherit"
          className={styles.feedback__text}
        >
          Повторить
        </Typography>
      </Button>
    )}
  </div>
);

const RelativeDetails = ({
  relative,
  organizationId,
}: {
  relative: Relative;
  organizationId: number;
}) => {
  const { state, retry } = usePersonOverview(relative.id, organizationId);
  const data = state.status === 'ready' ? state.data : undefined;
  const profile = data?.card.profile;

  return (
    <div className={styles.drawer__body}>
      <Typography
        component="span"
        variant="inherit"
        className={styles.drawer__avatar}
        aria-hidden="true"
      >
        {initials(relative.name)}
      </Typography>
      <Typography component="h3" variant="h2" className={styles.drawer__name}>
        {profile?.name ?? relative.name}
      </Typography>
      <Typography variant="inherit" className={styles.drawer__relation}>
        {relationName(relative.relation)}
        {data && ` · ${data.card.number}`}
      </Typography>
      <ConnectionBadge />
      {state.status === 'loading' && (
        <Typography
          role="status"
          variant="inherit"
          className={styles.feedback__text}
        >
          Загружаем карточку…
        </Typography>
      )}
      {state.status === 'error' && (
        <LoadError
          message={state.message}
          retry={state.retryable ? retry : undefined}
        />
      )}
      {data && profile && (
        <>
          <dl className={styles.drawer__facts}>
            {[
              ['Дата рождения', displayDate(profile.dob)],
              ['Город', profile.city || 'Не указан'],
              [
                'Карточка создана',
                data.card.originFundName || 'Фонд не указан',
              ],
            ].map(([label, value]) => (
              <div key={label} className={styles.drawer__fact}>
                <Typography
                  component="dt"
                  variant="inherit"
                  className={styles['drawer__fact-label']}
                >
                  {label}
                </Typography>
                <Typography
                  component="dd"
                  variant="inherit"
                  className={styles['drawer__fact-value']}
                >
                  {value}
                </Typography>
              </div>
            ))}
          </dl>
          <section
            className={styles.drawer__history}
            aria-labelledby="relative-history"
          >
            <Typography
              component="h4"
              variant="h2"
              id="relative-history"
              className={styles.drawer__subtitle}
            >
              История помощи
            </Typography>
            {data.recentHelp.length ? (
              <ul className={styles.drawer__appeals}>
                {data.recentHelp.map((appeal) => (
                  <Typography
                    key={appeal.id}
                    component="li"
                    variant="inherit"
                    className={styles.drawer__appeal}
                  >
                    {appeal.title}
                  </Typography>
                ))}
              </ul>
            ) : (
              <Typography variant="inherit" className={styles.drawer__relation}>
                Завершённых обращений пока нет.
              </Typography>
            )}
          </section>
        </>
      )}
      <Typography
        component={Link}
        to={`/#people/${relative.id}`}
        variant="inherit"
        className={styles.drawer__open}
      >
        Открыть карточку
        <img className={styles.drawer__icon} src={arrowUrl} alt="" />
      </Typography>
    </div>
  );
};

const PersonOverview = ({
  id,
  organizationId,
}: {
  id: string;
  organizationId: number;
}) => {
  const { state, retry, replaceCard, replaceAppeal } = usePersonOverview(
    id,
    organizationId,
  );
  const { reload } = useOutletContext<PeopleWorkspaceContext>();
  const navigate = useNavigate();
  const [access, setAccess] = useState<'admin' | 'employee' | 'error'>();
  const [accessAttempt, setAccessAttempt] = useState(0);
  const [archiveBusy, setArchiveBusy] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    void getPersonAccess(organizationId, controller.signal).then(
      (role) => {
        if (!controller.signal.aborted) setAccess(role);
      },
      () => {
        if (!controller.signal.aborted) setAccess('error');
      },
    );
    return () => controller.abort();
  }, [organizationId, accessAttempt]);
  const [selected, setSelected] = useState<DrawerSelection>();
  const [appealCreated, setAppealCreated] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const [activeSection, setActiveSection] = useState<Section>('Обзор');
  const tabList = useRef<HTMLDivElement>(null);
  const [relationsBusy, setRelationsBusy] = useState(false);
  const [appealBusy, setAppealBusy] = useState(false);
  const [appealsRevision, setAppealsRevision] = useState(0);
  const [filesBusy, setFilesBusy] = useState(false);
  const [filesRevision, setFilesRevision] = useState(0);
  const [uploadedFiles, setUploadedFiles] = useState(0);
  const [printTemplatesRevision, setPrintTemplatesRevision] = useState(0);
  const [fundraisersRevision, setFundraisersRevision] = useState(0);
  const drawerBusy = archiveBusy || relationsBusy || appealBusy || filesBusy;
  const data = state.status === 'ready' ? state.data : undefined;
  const profile = data?.card.profile;
  const currentAppeal = data?.latestOpen;
  const appealId = currentAppeal?.id;
  const [workPlan, setWorkPlan] = useState<{
    appealId: string;
    result: WorkPlan | 'error';
  }>();
  const [planAttempt, setPlanAttempt] = useState(0);
  const currentPlan =
    workPlan?.appealId === appealId ? workPlan?.result : undefined;

  useEffect(() => {
    if (!appealId) return;
    const request = new AbortController();
    void getWorkPlan(id, appealId, organizationId, request.signal).then(
      (result) => {
        if (!request.signal.aborted) setWorkPlan({ appealId, result });
      },
      () => {
        if (!request.signal.aborted) setWorkPlan({ appealId, result: 'error' });
      },
    );
    return () => request.abort();
  }, [id, appealId, organizationId, planAttempt]);

  const reloadWorkPlan = () => {
    setWorkPlan(undefined);
    setPlanAttempt((current) => current + 1);
  };

  const selectTab = (section: Section) => {
    setActiveSection(section);
    tabList.current
      ?.querySelectorAll<HTMLButtonElement>('[role="tab"]')
      [tabs.indexOf(section)]?.focus();
  };

  const moveTab = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let destination: number;
    switch (event.key) {
      case 'ArrowLeft':
        destination = (index + tabs.length - 1) % tabs.length;
        break;
      case 'ArrowRight':
        destination = (index + 1) % tabs.length;
        break;
      case 'Home':
        destination = 0;
        break;
      case 'End':
        destination = tabs.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    selectTab(tabs[destination]);
  };

  const openDrawer = (selection: DrawerSelection) => {
    setSelected(selection);
    if (dialog.current?.open) {
      dialog.current.scrollTop = 0;
      dialog.current.querySelector('button')?.focus();
    } else {
      dialog.current?.showModal();
    }
  };

  const closeDrawer = () => {
    const panel = dialog.current;
    if (!panel?.open || panel.hasAttribute('data-closing')) return;
    if (!panel.classList.contains(styles['drawer--animated'])) {
      panel.close();
      return;
    }
    panel.setAttribute('data-closing', '');
    void Promise.allSettled(
      panel.getAnimations().map(({ finished }) => finished),
    ).then(() => {
      if (panel.open) panel.close();
      panel.removeAttribute('data-closing');
    });
  };
  const refreshCard = () => {
    closeDrawer();
    retry();
  };

  const onArchived = (number: string) => {
    closeDrawer();
    reload();
    void navigate('/#people', {
      replace: true,
      state: { archivedNumber: number },
    });
  };

  const onAppealCreated = () => {
    dialog.current?.close();
    setAppealCreated(true);
    retry();
  };

  return (
    <div className={styles.overview}>
      <div className={styles.overview__bar}>
        <nav
          className={styles.overview__breadcrumbs}
          aria-label="Хлебные крошки"
        >
          <Typography
            component={Link}
            to="/#people"
            variant="inherit"
            className={styles.overview__breadcrumb}
          >
            База подопечных
          </Typography>
          <img
            className={styles['overview__small-icon']}
            src={chevronUrl}
            alt=""
          />
          <Typography
            component="span"
            variant="inherit"
            aria-current="page"
            className={styles.overview__breadcrumb}
          >
            {profile?.name ?? 'Карточка подопечного'}
          </Typography>
        </nav>
        <div className={styles['overview__bar-meta']}>
          <Typography
            component="span"
            variant="inherit"
            className={styles.overview__database}
          >
            Общая база
          </Typography>
          <Typography
            component="time"
            variant="inherit"
            className={styles.overview__date}
          >
            {pageDate.format(new Date())}
          </Typography>
        </div>
      </div>
      {state.status === 'loading' && (
        <Typography
          role="status"
          variant="inherit"
          className={styles.feedback__text}
        >
          Загружаем карточку…
        </Typography>
      )}
      {state.status === 'error' && (
        <LoadError
          message={state.message}
          retry={state.retryable ? retry : undefined}
        />
      )}
      {data && profile && (
        <div className={styles.overview__layout}>
          <aside
            className={styles.overview__profile}
            aria-label="Сведения о подопечном"
          >
            <div className={styles.overview__identity}>
              <Typography
                component="span"
                variant="inherit"
                aria-hidden="true"
                className={styles.overview__initials}
              >
                {initials(profile.name)}
              </Typography>
              <Typography
                component="p"
                variant="h2"
                className={styles['overview__person-name']}
              >
                {profile.name}
              </Typography>
            </div>
            <dl className={styles.overview__facts}>
              {[
                ['ID в базе', data.card.number, cardUrl],
                ['Дата рождения', displayDate(profile.dob), calendarUrl],
                ['Город', profile.city || 'Не указан', locationUrl],
                ['Телефон', maskPhone(profile.phone), phoneUrl],
                [
                  'Карточка создана',
                  data.card.originFundName || 'Фонд не указан',
                  personUrl,
                ],
                [
                  'Все правки — в истории изменений',
                  'Редактируют сотрудники всех фондов',
                  historyUrl,
                ],
              ].map(([label, value, icon]) => (
                <div className={styles.overview__fact} key={label}>
                  <img
                    className={styles['overview__fact-icon']}
                    src={icon}
                    alt=""
                  />
                  <Typography
                    component="dt"
                    variant="inherit"
                    className={styles['overview__fact-label']}
                  >
                    {label}
                  </Typography>
                  <Typography
                    component="dd"
                    variant="inherit"
                    className={styles['overview__fact-value']}
                  >
                    {value}
                  </Typography>
                </div>
              ))}
            </dl>
            <div className={styles.overview__access}>
              <img
                className={styles['overview__access-icon']}
                src={lockUrl}
                alt=""
              />
              <Typography
                variant="inherit"
                className={styles['overview__fact-label']}
              >
                Просмотр в пределах оформленных оснований
              </Typography>
            </div>
          </aside>
          <div className={styles.overview__content}>
            <div className={styles.overview__heading}>
              <Typography
                component="h1"
                variant="h1"
                className={styles['overview__heading-title']}
              >
                {activeSection === 'Документы для печати' ? (
                  <>
                    Документы <br className={styles.overview__break} />
                    для печати
                  </>
                ) : (
                  activeSection
                )}
              </Typography>
              <div className={styles.overview__actions}>
                {[
                  ['Добавить обращение', plusUrl],
                  ['Редактировать карточку', editUrl],
                ].map(([label, icon], index) => (
                  <Button
                    key={label}
                    variant="ghost"
                    size="none"
                    disabled={
                      index !== 0 && !Number.isSafeInteger(data.card.version)
                    }
                    onClick={() =>
                      openDrawer(
                        index === 0
                          ? { kind: 'new-appeal' }
                          : { kind: 'edit', card: data.card },
                      )
                    }
                    className={`${styles.overview__action} ${index === 0 ? styles['overview__action--primary'] : ''}`}
                  >
                    <img className={styles.overview__icon} src={icon} alt="" />
                    <Typography
                      component="span"
                      variant="inherit"
                      className={styles['overview__action-label']}
                    >
                      {label}
                    </Typography>
                  </Button>
                ))}
              </div>
            </div>
            <div
              ref={tabList}
              role="tablist"
              aria-label="Разделы карточки"
              className={styles.overview__tabs}
            >
              {tabs.map((tab, index) => {
                const active = tab === activeSection;
                return (
                  <Button
                    key={tab}
                    variant="ghost"
                    size="none"
                    role="tab"
                    id={`person-tab-${index}`}
                    aria-controls="person-tab-panel"
                    aria-selected={active}
                    tabIndex={active ? 0 : -1}
                    className={`${styles.overview__tab} ${active ? styles['overview__tab--active'] : ''}`}
                    onKeyDown={(event) => moveTab(event, index)}
                    onClick={() => setActiveSection(tab)}
                  >
                    <Typography
                      component="span"
                      variant="inherit"
                      className={styles['overview__tab-label']}
                    >
                      {tab}
                    </Typography>
                  </Button>
                );
              })}
            </div>
            {appealCreated && (
              <Typography
                role="status"
                variant="inherit"
                className={styles.appeals__description}
              >
                Обращение добавлено.
              </Typography>
            )}
            <section
              id="person-tab-panel"
              role="tabpanel"
              aria-labelledby={`person-tab-${tabs.indexOf(activeSection)}`}
              tabIndex={0}
              className={styles['overview__tab-panel']}
            >
              {activeSection === 'История изменений' ? (
                <PersonHistoryPanel
                  personId={id}
                  organizationId={organizationId}
                />
              ) : activeSection === 'Личные данные' ? (
                <PersonPersonalData
                  profile={data.card.profile}
                  onOpenHistory={() => selectTab('История изменений')}
                />
              ) : activeSection === 'Родственники' ? (
                <section
                  className={styles.relatives}
                  aria-labelledby="person-relatives-title"
                >
                  <div className={styles['overview__section-heading']}>
                    <Typography
                      component="h2"
                      variant="h2"
                      id="person-relatives-title"
                      className={styles.family__title}
                    >
                      Подтверждённые связи
                    </Typography>
                    <Button
                      variant="ghost"
                      size="none"
                      disabled={
                        !Number.isSafeInteger(data.card.version) ||
                        data.card.version < 1
                      }
                      className={styles.overview__action}
                      onClick={() => openDrawer({ kind: 'relations' })}
                    >
                      <img
                        className={styles.overview__icon}
                        src={editUrl}
                        alt=""
                      />
                      <Typography
                        component="span"
                        variant="inherit"
                        className={styles['overview__action-label']}
                      >
                        Изменить связи
                      </Typography>
                    </Button>
                  </div>
                  <Typography
                    variant="inherit"
                    className={styles.family__relation}
                  >
                    Родство подтверждает сотрудник. Совпадение фамилии или
                    телефона требует проверки.
                  </Typography>
                  {data.relatives.length ? (
                    <ul className={styles.relatives__list}>
                      {data.relatives.map((relative) => (
                        <li
                          key={relative.id}
                          className={styles.relatives__item}
                        >
                          <RelativeCard
                            relative={relative}
                            onClick={() =>
                              openDrawer({ kind: 'relative', relative })
                            }
                          />
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <Typography
                      variant="inherit"
                      className={styles.family__relation}
                    >
                      Связанных карточек пока нет.
                    </Typography>
                  )}
                </section>
              ) : activeSection === 'Обращения' ? (
                <PersonAppeals
                  personId={id}
                  organizationId={organizationId}
                  revision={appealsRevision}
                  onSelect={(appeal) =>
                    openDrawer({ kind: 'appeal', appeal, fromList: true })
                  }
                />
              ) : activeSection === 'Файлы' ? (
                <>
                  {uploadedFiles > 0 && (
                    <Typography
                      role="status"
                      variant="inherit"
                      className={styles.appeals__description}
                    >
                      Загружено файлов · {uploadedFiles}
                    </Typography>
                  )}
                  <PersonFiles
                    personId={id}
                    organizationId={organizationId}
                    revision={filesRevision}
                    canUpload={
                      Number.isSafeInteger(data.card.version) &&
                      data.card.version > 0
                    }
                    onUpload={(category) => {
                      setUploadedFiles(0);
                      openDrawer({ kind: 'file-upload', category });
                    }}
                    onOpen={(file) =>
                      openDrawer({ kind: 'file-preview', file })
                    }
                  />
                </>
              ) : activeSection === 'Документы для печати' ? (
                <PersonPrintDocuments
                  key={printTemplatesRevision}
                  organizationId={organizationId}
                  canAttach={
                    Number.isSafeInteger(data.card.version) &&
                    data.card.version > 0
                  }
                  onAttach={() => {
                    selectTab('Файлы');
                    setUploadedFiles(0);
                    openDrawer({ kind: 'file-upload', category: 'consents' });
                  }}
                  onOpen={(template) =>
                    openDrawer({ kind: 'print-preview', template })
                  }
                />
              ) : activeSection === 'Сборы' ? (
                <PersonFundraisers
                  personId={id}
                  organizationId={organizationId}
                  revision={fundraisersRevision}
                  onAppeals={() => selectTab('Обращения')}
                  onOpen={(fundraiser) =>
                    openDrawer({ kind: 'fundraiser', fundraiser })
                  }
                />
              ) : (
                <>
                  <section
                    className={styles.overview__current}
                    aria-labelledby="person-current-appeal"
                  >
                    <img
                      className={styles['overview__current-icon']}
                      src={heartUrl}
                      alt=""
                    />
                    <div className={styles['overview__current-copy']}>
                      <Typography
                        component="h2"
                        id="person-current-appeal"
                        variant="inherit"
                        className={styles['overview__current-label']}
                      >
                        Текущее обращение
                      </Typography>
                      <Typography
                        variant="inherit"
                        className={styles['overview__current-title']}
                      >
                        {data.latestOpen?.title ?? 'Открытых обращений нет'}
                      </Typography>
                    </div>
                    {currentAppeal && (
                      <Button
                        variant="ghost"
                        size="none"
                        className={styles['overview__current-side']}
                        onClick={() =>
                          openDrawer({ kind: 'appeal', appeal: currentAppeal })
                        }
                      >
                        <Typography
                          component="span"
                          variant="inherit"
                          className={styles['overview__current-meta']}
                        >
                          {currentAppeal.number}
                          <br className={styles.overview__break} />
                          от {displayDate(currentAppeal.createdAt)}
                        </Typography>
                        <img
                          className={styles['overview__current-arrow']}
                          src={arrowUrl}
                          alt=""
                        />
                      </Button>
                    )}
                  </section>
                  <section
                    className={styles.family}
                    aria-labelledby="person-family-title"
                  >
                    <div className={styles.family__heading}>
                      <Typography
                        component="h2"
                        variant="h2"
                        className={styles.family__title}
                        id="person-family-title"
                      >
                        Семья и связи
                      </Typography>
                    </div>
                    {data.relatives.length ? (
                      <div className={styles.family__tree}>
                        <div className={styles.family__root}>
                          <span className={styles['family__root-avatar']}>
                            <img
                              className={styles['family__person-icon']}
                              src={personUrl}
                              alt=""
                            />
                          </span>
                          <span className={styles.family__copy}>
                            <Typography
                              component="span"
                              variant="inherit"
                              className={styles.family__name}
                            >
                              {shortName(profile.name)}
                            </Typography>
                            <Typography
                              component="span"
                              variant="inherit"
                              className={styles.family__relation}
                            >
                              {data.card.number}
                            </Typography>
                          </span>
                        </div>
                        <ul className={styles.family__list}>
                          {data.relatives.map((relative) => (
                            <li
                              key={relative.id}
                              className={styles.family__item}
                            >
                              <RelativeCard
                                relative={relative}
                                onClick={() =>
                                  openDrawer({ kind: 'relative', relative })
                                }
                              />
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : (
                      <Typography
                        variant="inherit"
                        className={styles.family__relation}
                      >
                        Связанных карточек пока нет.
                      </Typography>
                    )}
                  </section>
                  <section
                    className={styles.overview__next}
                    aria-labelledby="person-next-step"
                  >
                    <div className={styles['overview__section-heading']}>
                      <Typography
                        component="h2"
                        id="person-next-step"
                        variant="h2"
                        className={styles['overview__next-title']}
                      >
                        Следующий шаг
                      </Typography>
                      {appealId && currentPlan && currentPlan !== 'error' && (
                        <Button
                          variant="ghost"
                          size="none"
                          className={styles.appeals__link}
                          onClick={() =>
                            openDrawer({
                              kind: 'work-plan',
                              appealId,
                              plan: currentPlan,
                            })
                          }
                        >
                          <Typography
                            component="span"
                            variant="inherit"
                            className={styles['appeals__button-label']}
                          >
                            Настроить работу
                          </Typography>
                          <img
                            className={styles.appeals__chevron}
                            src={arrowUrl}
                            alt=""
                          />
                        </Button>
                      )}
                    </div>
                    {currentPlan === 'error' ? (
                      <LoadError
                        message="Не удалось загрузить план работы."
                        retry={reloadWorkPlan}
                      />
                    ) : currentPlan?.version ? (
                      <>
                        <Typography
                          variant="inherit"
                          className={styles.audit__action}
                        >
                          {currentPlan.nextStep}
                        </Typography>
                        <Typography
                          variant="inherit"
                          className={styles['overview__next-copy']}
                        >
                          {currentPlan.assignee}
                          {currentPlan.due &&
                            ` · до ${displayDate(currentPlan.due)}`}
                        </Typography>
                      </>
                    ) : (
                      <Typography
                        variant="inherit"
                        className={styles['overview__next-copy']}
                      >
                        {currentPlan
                          ? 'Назначьте ответственного и укажите ближайшее действие.'
                          : currentAppeal
                            ? 'Загружаем план работы…'
                            : 'Сейчас открытых обращений нет. При необходимости добавьте новое.'}
                      </Typography>
                    )}
                  </section>
                  <PersonConversations
                    personId={id}
                    organizationId={organizationId}
                  />
                  <section
                    className={styles.appealHistory}
                    aria-labelledby="person-help-history"
                  >
                    <div className={styles['overview__section-heading']}>
                      <Typography
                        component="h2"
                        id="person-help-history"
                        variant="h2"
                        className={styles['overview__next-title']}
                      >
                        История помощи
                      </Typography>
                      <Button
                        variant="ghost"
                        size="none"
                        className={styles.appeals__link}
                        onClick={() => selectTab('Обращения')}
                      >
                        <Typography
                          component="span"
                          variant="inherit"
                          className={styles['appeals__button-label']}
                        >
                          Все обращения
                        </Typography>
                        <img
                          className={styles.appeals__chevron}
                          src={arrowUrl}
                          alt=""
                        />
                      </Button>
                    </div>
                    {data.recentHelp.length ? (
                      <AppealRows
                        items={data.recentHelp}
                        onSelect={(appeal) =>
                          openDrawer({ kind: 'appeal', appeal })
                        }
                      />
                    ) : (
                      <Typography
                        variant="inherit"
                        className={styles.appeals__description}
                      >
                        Завершённых обращений пока нет.
                      </Typography>
                    )}
                  </section>
                </>
              )}
            </section>
            <section
              className={styles.overview__management}
              aria-labelledby="person-management"
            >
              <div className={styles['overview__management-copy']}>
                <Typography
                  component="h2"
                  id="person-management"
                  variant="inherit"
                  className={styles['overview__management-title']}
                >
                  Управление карточкой
                </Typography>
                <Typography
                  variant="inherit"
                  className={styles['overview__next-copy']}
                >
                  Удаление доступно только администратору. История и связанные
                  материалы сохраняются.
                </Typography>
                {access === 'error' && (
                  <LoadError
                    message="Не удалось проверить право на удаление."
                    retry={() => {
                      setAccess(undefined);
                      setAccessAttempt((current) => current + 1);
                    }}
                  />
                )}
              </div>
              <Button
                variant="ghost"
                size="none"
                disabled={
                  access !== 'admin' ||
                  !Number.isSafeInteger(data.card.version) ||
                  data.card.version < 1
                }
                onClick={() => openDrawer({ kind: 'archive' })}
                className={styles['overview__management-delete']}
              >
                <Typography
                  component="span"
                  variant="inherit"
                  className={styles['overview__action-label']}
                >
                  Удалить карточку
                </Typography>
              </Button>
            </section>
            <footer className={styles.overview__footer}>
              <Typography
                component="span"
                variant="inherit"
                className={styles['overview__footer-label']}
              >
                Noncom · База подопечных
              </Typography>
              {data.card.updatedAt && (
                <Typography
                  component="span"
                  variant="inherit"
                  className={styles['overview__footer-label']}
                >
                  Карточка обновлена {displayDate(data.card.updatedAt)}
                </Typography>
              )}
            </footer>
          </div>
        </div>
      )}
      <dialog
        ref={dialog}
        className={`${styles.drawer} ${selected?.kind === 'archive' ? styles['drawer--archive'] : ''} ${selected?.kind === 'print-preview' ? styles['drawer--print'] : ''} ${selected?.kind === 'edit' || selected?.kind === 'work-plan' ? styles['drawer--animated'] : ''}`}
        aria-labelledby="person-drawer-title"
        onClose={(event) => {
          if (!event.currentTarget.open) setSelected(undefined);
        }}
        onCancel={(event) => {
          if (drawerBusy) event.preventDefault();
          else if (
            selected?.kind === 'edit' ||
            selected?.kind === 'work-plan'
          ) {
            event.preventDefault();
            closeDrawer();
          }
        }}
        onClick={(event) => {
          if (!drawerBusy && event.target === event.currentTarget)
            closeDrawer();
        }}
      >
        <div className={styles.drawer__header}>
          <Typography
            component="h2"
            id="person-drawer-title"
            variant="h2"
            className={styles.drawer__title}
          >
            {selected ? drawerTitles[selected.kind] : 'Карточка подопечного'}
          </Typography>
          <Button
            variant="ghost"
            size="none"
            aria-label="Закрыть"
            disabled={drawerBusy}
            className={styles.drawer__close}
            onClick={closeDrawer}
          >
            <img className={styles.drawer__icon} src={closeUrl} alt="" />
          </Button>
        </div>
        {selected?.kind === 'relative' && (
          <RelativeDetails
            key={selected.relative.id}
            relative={selected.relative}
            organizationId={organizationId}
          />
        )}
        {selected?.kind === 'file-preview' && (
          <PersonFilePreview
            key={selected.file.id}
            file={selected.file}
            personId={id}
            organizationId={organizationId}
          />
        )}
        {selected?.kind === 'file-upload' && data && (
          <PersonFilesUpload
            category={selected.category}
            card={data.card}
            organizationId={organizationId}
            onBusyChange={setFilesBusy}
            onRefresh={(overview) =>
              replaceCard(overview.card, overview.relatives)
            }
            onSaved={(files) => {
              replaceCard({
                ...data.card,
                version: data.card.version + 1,
                updatedAt: files[0]?.uploadedAt ?? data.card.updatedAt,
              });
              setUploadedFiles(files.length);
              setFilesRevision((value) => value + 1);
              closeDrawer();
            }}
          />
        )}
        {selected?.kind === 'print-preview' && data && (
          <PersonPrintPreview
            card={data.card}
            organizationId={organizationId}
            template={selected.template}
            onEdit={() =>
              openDrawer({
                kind: 'edit',
                card: data.card,
                printTemplate: selected.template,
              })
            }
            onClose={(refresh) => {
              if (refresh) setPrintTemplatesRevision((value) => value + 1);
              closeDrawer();
            }}
          />
        )}
        {selected?.kind === 'fundraiser' && (
          <FundraiserDetails
            key={selected.fundraiser.id}
            fundraiser={selected.fundraiser}
            personId={id}
            organizationId={organizationId}
            currentAppeal={selected.parent?.appeal}
            onOpenAppeal={(appeal) =>
              openDrawer(
                selected.parent ?? {
                  kind: 'appeal',
                  appeal,
                  fromFundraiser: selected.fundraiser,
                },
              )
            }
            onBack={closeDrawer}
          />
        )}
        {selected?.kind === 'appeal' && data && (
          <AppealDetails
            appeal={selected.appeal}
            personName={data.card.profile.name}
            personId={id}
            organizationId={organizationId}
            createdFundraiser={selected.createdFundraiser}
            onBack={
              selected.fromFundraiser || selected.fromList
                ? () => {
                    if (selected.fromFundraiser)
                      openDrawer({
                        kind: 'fundraiser',
                        fundraiser: selected.fromFundraiser,
                      });
                    else closeDrawer();
                  }
                : undefined
            }
            backLabel={selected.fromFundraiser ? 'К сбору' : undefined}
            onOpenFundraiser={(fundraiser) =>
              openDrawer({ kind: 'fundraiser', fundraiser, parent: selected })
            }
            onEdit={() => openDrawer({ kind: 'appeal-edit', parent: selected })}
            onFundraiser={() =>
              openDrawer({ kind: 'appeal-fundraiser', parent: selected })
            }
            onReport={() =>
              openDrawer({ kind: 'appeal-report', parent: selected })
            }
            onPlan={(plan) =>
              openDrawer({
                kind: 'work-plan',
                appealId: selected.appeal.id,
                plan,
                parent: selected,
              })
            }
          />
        )}
        {selected?.kind === 'appeal-edit' && data && (
          <PersonAppealForm
            card={data.card}
            appeal={selected.parent.appeal}
            organizationId={organizationId}
            onBusyChange={setAppealBusy}
            onBack={() => openDrawer(selected.parent)}
            onSaved={(appeal) => {
              replaceAppeal(appeal);
              setAppealsRevision((value) => value + 1);
              openDrawer({ ...selected.parent, appeal });
            }}
          />
        )}
        {selected?.kind === 'appeal-fundraiser' && data && (
          <NewAppealFundraiser
            appeal={selected.parent.appeal}
            personId={id}
            personName={data.card.profile.name}
            organizationId={organizationId}
            onBusyChange={setAppealBusy}
            onBack={() => openDrawer(selected.parent)}
            onSaved={(createdFundraiser, overview) => {
              if (overview) replaceCard(overview.card, overview.relatives);
              setFundraisersRevision((value) => value + 1);
              openDrawer({ ...selected.parent, createdFundraiser });
            }}
          />
        )}
        {selected?.kind === 'appeal-report' && (
          <div className={styles.drawer__body}>
            <Typography
              component="h3"
              variant="h3"
              className={styles.drawer__subtitle}
            >
              {selected.parent.appeal.title}
            </Typography>
            <Typography
              variant="inherit"
              className={styles.appeals__description}
            >
              Модуль отчётов пока недоступен. Результат помощи сохранён в
              обращении.
            </Typography>
            <Button
              variant="outline"
              className={styles.appeals__button}
              onClick={() => openDrawer(selected.parent)}
            >
              <Typography component="span" variant="inherit">
                К обращению
              </Typography>
            </Button>
          </div>
        )}
        {selected?.kind === 'relations' && data && (
          <PersonRelationsForm
            card={data.card}
            relatives={data.relatives}
            organizationId={organizationId}
            onBusyChange={setRelationsBusy}
            onSaved={(card, relatives) => {
              replaceCard(card, relatives);
              reload();
              closeDrawer();
            }}
            onRefresh={refreshCard}
          />
        )}
        {selected?.kind === 'archive' && data && (
          <PersonArchiveForm
            card={data.card}
            relativeCount={data.relatives.length}
            organizationId={organizationId}
            busy={archiveBusy}
            onBusyChange={setArchiveBusy}
            onArchived={() => onArchived(data.card.number)}
            onRefresh={refreshCard}
            onCancel={closeDrawer}
          />
        )}
        {selected?.kind === 'edit' && (
          <PersonEditForm
            card={selected.card}
            organizationId={organizationId}
            onSaved={(card) => {
              replaceCard(card);
              reload();
              if (selected.printTemplate) {
                openDrawer({
                  kind: 'print-preview',
                  template: selected.printTemplate,
                });
              } else {
                closeDrawer();
              }
            }}
            onRefresh={refreshCard}
          />
        )}
        {selected?.kind === 'work-plan' && (
          <PersonWorkPlanForm
            personId={id}
            appealId={selected.appealId}
            organizationId={organizationId}
            plan={selected.plan}
            onBusyChange={setAppealBusy}
            onBack={
              selected.parent &&
              (() => {
                if (selected.parent) openDrawer(selected.parent);
              })
            }
            onSaved={(result) => {
              if (selected.appealId === appealId) {
                setWorkPlan({ appealId: selected.appealId, result });
              }
              if (selected.parent) openDrawer(selected.parent);
              else closeDrawer();
            }}
            onRefresh={() => {
              if (selected.appealId === appealId) reloadWorkPlan();
              if (selected.parent) openDrawer(selected.parent);
              else closeDrawer();
            }}
          />
        )}
        {selected?.kind === 'new-appeal' && data && (
          <PersonAppealForm
            card={data.card}
            organizationId={organizationId}
            onBusyChange={setAppealBusy}
            onSaved={onAppealCreated}
          />
        )}
      </dialog>
    </div>
  );
};

export const PersonOverviewPage = () => {
  const { personId } = useParams();
  const { organizationId } = useOutletContext<PeopleWorkspaceContext>();
  if (!personId || !organizationId) {
    return <LoadError message="Карточка недоступна для вашей организации." />;
  }
  return (
    <PersonOverview
      key={`${organizationId}:${personId}`}
      id={personId}
      organizationId={organizationId}
    />
  );
};
