import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useOutletContext, useParams } from 'react-router';

import { Button, Typography } from '@/shared/ui';

import {
  type Appeal,
  getPersonAccess,
  type Relative,
} from '../api/person-overview-api';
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
import {
  AppealDetails,
  AppealRows,
  NewAppeal,
  PersonAppeals,
} from './person-appeals';
import { PersonArchiveForm } from './person-archive-form';
import { PersonHistoryPanel } from './person-history-panel';
import styles from './person-overview-page.module.scss';
import { PersonPersonalData } from './person-personal-data';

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
];

type DrawerSelection =
  | { kind: 'relative'; relative: Relative }
  | { kind: 'appeal'; appeal: Appeal; fromList?: boolean }
  | { kind: 'appeals' | 'new-appeal' | 'history' | 'archive' };

const drawerTitles: Record<DrawerSelection['kind'], string> = {
  relative: 'Связанная карточка',
  appeal: 'Обращение',
  appeals: 'Обращения',
  history: 'История изменений',
  archive: 'Удаление карточки',
  'new-appeal': 'Добавить обращение',
};

const ConnectionBadge = () => (
  <Typography component="span" variant="inherit" className={styles.badge}>
    <img className={styles.badge__icon} src={checkUrl} alt="" />
    Связь подтверждена сотрудником
  </Typography>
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
  const { state, retry } = usePersonOverview(id, organizationId);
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
  const [activeSection, setActiveSection] = useState('Обзор');
  const familyHeading = useRef<HTMLDivElement>(null);
  const focusFamilyOnMount = useRef(false);
  const showFamily = () => {
    if (familyHeading.current) {
      familyHeading.current.focus();
    } else {
      focusFamilyOnMount.current = true;
      setActiveSection('Обзор');
    }
  };
  const data = state.status === 'ready' ? state.data : undefined;
  const profile = data?.card.profile;
  const currentAppeal = data?.latestOpen;

  const openDrawer = (selection: DrawerSelection) => {
    setSelected(selection);
    if (dialog.current?.open) {
      dialog.current.querySelector('button')?.focus();
    } else {
      dialog.current?.showModal();
    }
  };

  const closeDrawer = () => dialog.current?.close();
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
    <div className={`${styles.overview} route-enter`}>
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
                {activeSection}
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
                    disabled={index !== 0}
                    onClick={() => openDrawer({ kind: 'new-appeal' })}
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
            <nav
              className={styles.overview__tabs}
              aria-label="Разделы карточки"
            >
              {tabs.map((tab) => {
                const switchesSection =
                  tab === 'Обзор' || tab === 'Личные данные';
                const opensDrawer =
                  tab === 'Обращения' || tab === 'История изменений';
                const active = tab === activeSection;
                return (
                  <Button
                    key={tab}
                    variant="ghost"
                    size="none"
                    disabled={
                      !switchesSection && !opensDrawer && tab !== 'Родственники'
                    }
                    aria-pressed={switchesSection ? active : undefined}
                    className={`${styles.overview__tab} ${active ? styles['overview__tab--active'] : ''}`}
                    onClick={() => {
                      if (switchesSection) setActiveSection(tab);
                      if (tab === 'Обращения') openDrawer({ kind: 'appeals' });
                      if (tab === 'История изменений')
                        openDrawer({ kind: 'history' });
                      if (tab === 'Родственники') showFamily();
                    }}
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
            </nav>
            {appealCreated && (
              <Typography
                role="status"
                variant="inherit"
                className={styles.appeals__description}
              >
                Обращение добавлено.
              </Typography>
            )}
            {activeSection === 'Личные данные' ? (
              <PersonPersonalData
                profile={data.card.profile}
                onOpenHistory={() => openDrawer({ kind: 'history' })}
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
                  <div
                    tabIndex={-1}
                    ref={(element) => {
                      familyHeading.current = element;
                      if (element && focusFamilyOnMount.current) {
                        focusFamilyOnMount.current = false;
                        element.focus();
                      }
                    }}
                    className={styles.family__heading}
                  >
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
                          <li key={relative.id} className={styles.family__item}>
                            <Button
                              variant="ghost"
                              size="none"
                              className={styles.family__card}
                              onClick={() => {
                                openDrawer({ kind: 'relative', relative });
                              }}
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
                              <img
                                className={styles.family__chevron}
                                src={chevronUrl}
                                alt=""
                              />
                            </Button>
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
                    {currentAppeal && (
                      <Button
                        variant="ghost"
                        size="none"
                        className={styles.appeals__link}
                        onClick={() =>
                          openDrawer({ kind: 'appeal', appeal: currentAppeal })
                        }
                      >
                        <Typography
                          component="span"
                          variant="inherit"
                          className={styles['appeals__button-label']}
                        >
                          Открыть обращение
                        </Typography>
                        <img
                          className={styles.appeals__chevron}
                          src={arrowUrl}
                          alt=""
                        />
                      </Button>
                    )}
                  </div>
                  <Typography
                    variant="inherit"
                    className={styles['overview__next-copy']}
                  >
                    {currentAppeal
                      ? 'Посмотрите, какая помощь требуется по открытому обращению.'
                      : 'Сейчас открытых обращений нет. При необходимости добавьте новое.'}
                  </Typography>
                </section>
                <details className={styles.conversation}>
                  <summary className={styles.conversation__trigger}>
                    <Typography
                      component="span"
                      variant="inherit"
                      className={styles.conversation__label}
                    >
                      Общение и договорённости
                    </Typography>
                    <img
                      className={styles.conversation__icon}
                      src={chevronUrl}
                      alt=""
                    />
                  </summary>
                  <Typography
                    variant="inherit"
                    className={styles.conversation__description}
                  >
                    Журнал договорённостей пока недоступен.
                  </Typography>
                </details>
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
                      onClick={() => openDrawer({ kind: 'appeals' })}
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
        className={`${styles.drawer} ${selected?.kind === 'archive' ? styles['drawer--archive'] : ''}`}
        aria-labelledby="person-drawer-title"
        onClose={(event) => {
          if (!event.currentTarget.open) setSelected(undefined);
        }}
        onCancel={(event) => {
          if (archiveBusy) event.preventDefault();
        }}
        onClick={(event) => {
          if (!archiveBusy && event.target === event.currentTarget)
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
            disabled={archiveBusy}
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
        {selected?.kind === 'appeal' && (
          <AppealDetails
            appeal={selected.appeal}
            onBack={
              selected.fromList
                ? () => openDrawer({ kind: 'appeals' })
                : undefined
            }
          />
        )}
        {selected?.kind === 'appeals' && (
          <PersonAppeals
            personId={id}
            organizationId={organizationId}
            onSelect={(appeal) =>
              openDrawer({ kind: 'appeal', appeal, fromList: true })
            }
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
        {selected?.kind === 'history' && (
          <PersonHistoryPanel personId={id} organizationId={organizationId} />
        )}
        {selected?.kind === 'new-appeal' && (
          <NewAppeal
            personId={id}
            organizationId={organizationId}
            onCreated={onAppealCreated}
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
