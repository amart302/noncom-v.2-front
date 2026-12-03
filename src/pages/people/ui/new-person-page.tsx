import {
  type ChangeEvent,
  type SubmitEvent,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router';

import { Button, Input, Typography } from '@/shared/ui';

import {
  type DuplicateReview,
  getPersonRequestError,
  getPersonReview,
  readDuplicateReview,
  serializePersonCard,
} from '../api/person-create-api';
import arrowUrl from '../assets/arrow.svg';
import checkUrl from '../assets/check.svg';
import chevronUrl from '../assets/chevron.svg';
import personUrl from '../assets/person.svg';
import uploadUrl from '../assets/upload.svg';
import {
  documentLabels,
  type DraftAttachment,
  type DraftRelation,
  fileCategories,
  getDocument,
  getDocumentType,
  type PersonDraft,
  type PersonTextField,
  relationLabels,
  steps,
} from '../model/person-draft';
import {
  findInvalidStep,
  localDate,
  type PersonErrors,
  reasonForFiles,
  validatePerson,
} from '../model/person-validation';
import styles from './new-person-page.module.scss';
import type { PeopleWorkspaceContext } from './people-workspace';

type Field = {
  key: PersonTextField;
  label: string;
  type?: 'date' | 'tel';
  wide?: boolean;
  required?: boolean;
  options?: [string, string][];
};

const basicFields: Field[] = [
  { key: 'name', label: 'Фамилия, имя, отчество', wide: true, required: true },
  { key: 'birthDate', label: 'Дата рождения', type: 'date', required: true },
  { key: 'phone', label: 'Телефон', type: 'tel' },
  { key: 'city', label: 'Населённый пункт' },
  {
    key: 'gender',
    label: 'Пол',
    options: [
      ['', 'Не указан'],
      ['female', 'Женский'],
      ['male', 'Мужской'],
    ],
  },
  { key: 'registeredAddress', label: 'Адрес регистрации', wide: true },
  { key: 'livingAddress', label: 'Адрес проживания', wide: true },
];

const documentFields: Field[] = [
  { key: 'documentNumber', label: 'Серия и номер документа' },
  { key: 'issuedBy', label: 'Кем выдан документ', wide: true },
  { key: 'issuedDate', label: 'Дата выдачи', type: 'date' },
  { key: 'birthPlace', label: 'Место рождения' },
  { key: 'departmentCode', label: 'Код подразделения' },
];

const representativeFields: Field[] = [
  {
    key: 'representative',
    label: 'ФИО законного представителя',
    required: true,
  },
  { key: 'representativePhone', label: 'Телефон представителя', type: 'tel' },
  {
    key: 'representativeRelation',
    label: 'Кем приходится ребёнку',
    required: true,
    options: [
      ['', 'Выберите из списка'],
      ['mother', 'Мать'],
      ['father', 'Отец'],
      ['guardian', 'Опекун'],
      ['legal_representative', 'Законный представитель'],
    ],
  },
];

const dateFormatter = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'long' });
const fileId = (file: File) => `${file.name}:${file.size}:${file.lastModified}`;

export const NewPersonPage = () => {
  const { people, organizationId, draft, setDraft, saveDraft, completeDraft } =
    useOutletContext<PeopleWorkspaceContext>();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [fileError, setFileError] = useState('');
  const [errors, setErrors] = useState<PersonErrors>({});
  const [requestError, setRequestError] = useState('');
  const [pending, setPending] = useState<'review' | 'save'>();
  const [review, setReview] = useState<DuplicateReview>();
  const [duplicateConfirmed, setDuplicateConfirmed] = useState(false);
  const request = useRef<AbortController>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const previousStep = useRef(step);
  const fileInput = useRef<HTMLInputElement>(null);
  const cardType = draft.child ? 'Ребёнок' : 'Взрослый';
  const name = draft.name.trim();
  const hasDuplicates = Boolean(review?.candidates.length);

  useEffect(() => {
    window.scrollTo(0, 0);
    return () => request.current?.abort();
  }, []);

  useEffect(() => {
    if (previousStep.current === step) return;
    previousStep.current = step;
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({ block: 'center' });
  }, [step]);

  const update = <Key extends keyof PersonDraft>(
    key: Key,
    value: PersonDraft[Key],
  ) => {
    setDraft((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    setRequestError('');
  };

  const updateRelation = (id: string, changes: Partial<DraftRelation>) => {
    update(
      'relations',
      draft.relations.map((relation) =>
        relation.id === id ? { ...relation, ...changes } : relation,
      ),
    );
  };

  const continueForm = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (request.current) return;
    setRequestError('');
    const validationErrors = validatePerson(draft);
    const invalidStep = findInvalidStep(validationErrors, step);
    if (invalidStep !== -1) {
      setErrors(validationErrors);
      setStep(invalidStep);
      return;
    }
    setErrors({});
    if (step < 2) {
      setStep(step + 1);
      return;
    }
    if (!organizationId) {
      setRequestError('В вашем аккаунте не указана организация.');
      return;
    }
    if (step === 3 && hasDuplicates && !duplicateConfirmed) return;

    const controller = new AbortController();
    request.current = controller;
    setPending(step === 2 ? 'review' : 'save');
    try {
      if (step === 2) {
        const result = await getPersonReview(
          organizationId,
          draft,
          controller.signal,
        );
        if (controller.signal.aborted) return;
        setReview(result);
        setDuplicateConfirmed(false);
        setStep(3);
      } else {
        const card = serializePersonCard(
          draft,
          hasDuplicates ? review?.duplicateReview : undefined,
        );
        const created = await saveDraft(card, controller.signal);
        if (controller.signal.aborted) return;
        completeDraft(created.number);
        void navigate('/#people', { replace: true });
      }
    } catch (error) {
      if (controller.signal.aborted) return;
      const currentReview = readDuplicateReview(error);
      if (currentReview) {
        setReview(currentReview);
        setDuplicateConfirmed(false);
        setRequestError(
          'Результаты проверки изменились. Проверьте возможные совпадения ещё раз.',
        );
      } else {
        setRequestError(getPersonRequestError(error));
      }
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setPending(undefined);
    }
  };

  const addFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const files = new Map(
      draft.files.map((attachment) => [fileId(attachment.file), attachment]),
    );
    for (const file of Array.from(event.currentTarget.files ?? [])) {
      const id = fileId(file);
      if (!files.has(id)) files.set(id, { file, category: 'other' });
    }
    event.currentTarget.value = '';
    const attachments = [...files.values()];
    const error = reasonForFiles(attachments);
    setFileError(error ?? '');
    if (!error) update('files', attachments);
  };

  const renderField = ({
    key,
    label,
    type,
    wide,
    required,
    options,
  }: Field) => {
    return (
      <div
        key={key}
        className={
          wide
            ? `${styles['person-editor__field']} ${styles['person-editor__field--wide']}`
            : styles['person-editor__field']
        }
      >
        <Typography
          component="label"
          variant="inherit"
          className={styles['person-editor__label']}
          htmlFor={`person-${key}`}
        >
          {label}
          {required && (
            <span
              className={styles['person-editor__required']}
              aria-hidden="true"
            >
              {' '}
              *
            </span>
          )}
        </Typography>
        {options ? (
          <select
            id={`person-${key}`}
            className={styles['person-editor__control']}
            value={key === 'document' ? getDocumentType(draft) : draft[key]}
            required={required}
            aria-invalid={errors[key] ? true : undefined}
            aria-describedby={errors[key] ? `person-${key}-error` : undefined}
            onChange={(event) => update(key, event.target.value)}
          >
            {options.map(([value, text]) => (
              <option
                className={styles['person-editor__option']}
                key={value}
                value={value}
              >
                {text}
              </option>
            ))}
          </select>
        ) : (
          <Input
            id={`person-${key}`}
            className={styles['person-editor__control']}
            type={type}
            required={required}
            min={type === 'date' ? '1900-01-01' : undefined}
            max={type === 'date' ? localDate(new Date()) : undefined}
            value={draft[key]}
            error={errors[key]}
            onChange={(event) => update(key, event.target.value)}
          />
        )}
        {options && errors[key] && (
          <Typography
            id={`person-${key}-error`}
            variant="inherit"
            className={styles['person-editor__error']}
          >
            {errors[key]}
          </Typography>
        )}
      </div>
    );
  };

  const renderSummary = (entries: [string, string | number][]) => {
    return (
      <dl className={styles['person-editor__summary']}>
        {entries.map(([label, value]) => (
          <div className={styles['person-editor__summary-item']} key={label}>
            <Typography
              component="dt"
              variant="inherit"
              className={styles['person-editor__summary-label']}
            >
              {label}
            </Typography>
            <Typography
              component="dd"
              variant="inherit"
              className={styles['person-editor__summary-value']}
            >
              {value}
            </Typography>
          </div>
        ))}
      </dl>
    );
  };

  return (
    <div className={`${styles['person-editor']} route-enter`}>
      <header className={styles['person-editor__bar']}>
        <nav
          className={styles['person-editor__crumbs']}
          aria-label="Хлебные крошки"
        >
          <Link className={styles['person-editor__crumb-link']} to="/#people">
            База подопечных
          </Link>
          <img
            className={styles['person-editor__crumb-icon']}
            src={chevronUrl}
            alt=""
          />
          <Typography
            component="span"
            variant="inherit"
            className={styles['person-editor__crumb-current']}
            aria-current="page"
          >
            Новая карточка
          </Typography>
        </nav>
        <div className={styles['person-editor__bar-meta']}>
          <Typography
            component="span"
            variant="inherit"
            className={styles['person-editor__badge']}
          >
            Общая база
          </Typography>
          <Typography
            component="time"
            variant="inherit"
            className={styles['person-editor__date']}
          >
            {dateFormatter.format(new Date())}
          </Typography>
        </div>
      </header>

      <Link className={styles['person-editor__back-link']} to="/#people">
        <img
          className={`${styles['person-editor__icon']} ${styles['person-editor__icon--back']}`}
          src={arrowUrl}
          alt=""
        />
        В общую базу
      </Link>
      <Typography
        component="h1"
        variant="h1"
        className={styles['person-editor__title']}
      >
        Новая карточка подопечного
      </Typography>
      <Typography variant="inherit" className={styles['person-editor__intro']}>
        Заполните данные подопечного. Перед сохранением система проверит
        возможные совпадения в реестре.
      </Typography>

      <ol
        className={styles['person-editor__steps']}
        aria-label="Этапы создания карточки"
      >
        {steps.map((label, index) => (
          <li
            key={label}
            className={styles['person-editor__step']}
            data-complete={index < step}
            aria-current={index === step ? 'step' : undefined}
          >
            <span className={styles['person-editor__step-number']}>
              {index < step ? (
                <img
                  className={styles['person-editor__icon']}
                  src={checkUrl}
                  alt="Завершён"
                />
              ) : (
                index + 1
              )}
            </span>
            <Typography
              component="span"
              variant="inherit"
              className={styles['person-editor__step-label']}
            >
              {label}
            </Typography>
          </li>
        ))}
      </ol>

      <div className={styles['person-editor__form-area']}>
        <form
          className={styles['person-editor__form']}
          onSubmit={(event) => void continueForm(event)}
          noValidate
        >
          <div className={styles['person-editor__form-heading']}>
            <h2
              className={styles['person-editor__step-title']}
              ref={heading}
              tabIndex={-1}
            >
              {steps[step]}
            </h2>
            <Typography
              component="span"
              variant="inherit"
              className={styles['person-editor__step-count']}
            >
              Шаг {step + 1} из {steps.length}
            </Typography>
          </div>

          {step === 0 && (
            <>
              <fieldset className={styles['person-editor__type']}>
                <Typography
                  component="legend"
                  variant="inherit"
                  className={styles['person-editor__label']}
                >
                  Тип карточки
                </Typography>
                <div className={styles['person-editor__type-options']}>
                  {[
                    {
                      child: false,
                      title: 'Взрослый',
                      description: 'Личные данные и паспорт',
                    },
                    {
                      child: true,
                      title: 'Ребёнок',
                      description: 'Документ ребёнка и представитель',
                    },
                  ].map((item) => (
                    <label
                      className={styles['person-editor__type-option']}
                      key={item.title}
                    >
                      <input
                        className={styles['person-editor__radio']}
                        type="radio"
                        name="card-type"
                        checked={draft.child === item.child}
                        onChange={() =>
                          setDraft((current) => ({
                            ...current,
                            child: item.child,
                            document: '',
                          }))
                        }
                      />
                      <span className={styles['person-editor__type-copy']}>
                        <Typography
                          component="strong"
                          variant="inherit"
                          className={styles['person-editor__type-title']}
                        >
                          {item.title}
                        </Typography>
                        <Typography
                          component="span"
                          variant="inherit"
                          className={styles['person-editor__help']}
                        >
                          {item.description}
                        </Typography>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className={styles['person-editor__fields']}>
                {basicFields.map(renderField)}
              </div>
              <Typography
                variant="inherit"
                className={styles['person-editor__help']}
              >
                Звёздочкой отмечены обязательные поля. Остальные сведения можно
                дополнить позже.
              </Typography>
            </>
          )}

          {step === 1 && (
            <>
              <div className={styles['person-editor__fields']}>
                {renderField({
                  key: 'document',
                  label: 'Документ, удостоверяющий личность',
                  wide: true,
                  options: Object.entries(documentLabels),
                })}
                {documentFields.map(renderField)}
              </div>
              {draft.child && (
                <section
                  className={styles['person-editor__section']}
                  aria-labelledby="person-representative-title"
                >
                  <Typography
                    component="h3"
                    variant="h3"
                    className={styles['person-editor__section-title']}
                    id="person-representative-title"
                  >
                    Законный представитель
                  </Typography>
                  <div className={styles['person-editor__fields']}>
                    {representativeFields.map(renderField)}
                  </div>
                  <div className={styles['person-editor__field']}>
                    <Input
                      type="checkbox"
                      label="Данные представителя проверены"
                      checked={draft.representativeVerified}
                      required
                      error={errors.representativeVerified}
                      onChange={(event) =>
                        update('representativeVerified', event.target.checked)
                      }
                    />
                  </div>
                </section>
              )}
              <Typography
                variant="inherit"
                className={styles['person-editor__help']}
              >
                Отсутствующие реквизиты остаются незаполненными. Медицинские
                сведения и обстоятельства не добавляются автоматически.
              </Typography>
            </>
          )}

          {step === 2 && (
            <>
              <section
                className={styles['person-editor__section']}
                aria-labelledby="person-relatives"
              >
                <Typography
                  component="h3"
                  variant="h3"
                  className={styles['person-editor__section-title']}
                  id="person-relatives"
                >
                  Родственники и представители
                </Typography>
                <Typography
                  variant="inherit"
                  className={styles['person-editor__help']}
                >
                  Связывайте только проверенные карточки из общей базы.
                </Typography>
                <div className={styles['person-editor__field']}>
                  <Typography
                    component="label"
                    variant="inherit"
                    className={styles['person-editor__label']}
                    htmlFor="person-related"
                  >
                    Добавить связанную карточку
                  </Typography>
                  <select
                    className={styles['person-editor__control']}
                    id="person-related"
                    value=""
                    onChange={(event) => {
                      const person = people.find(
                        ({ id }) => id === event.target.value,
                      );
                      if (person) {
                        update('relations', [
                          ...draft.relations,
                          {
                            id: person.id,
                            name: person.name,
                            relation: '',
                            reverse: '',
                            verified: false,
                          },
                        ]);
                      }
                    }}
                  >
                    <option
                      className={styles['person-editor__option']}
                      value=""
                    >
                      Выберите человека
                    </option>
                    {people
                      .filter(
                        (person) =>
                          !draft.relations.some(({ id }) => id === person.id),
                      )
                      .map((person) => (
                        <option
                          className={styles['person-editor__option']}
                          key={person.id}
                          value={person.id}
                        >
                          {person.name} · {person.number}
                        </option>
                      ))}
                  </select>
                </div>
                {draft.relations.map((relation) => (
                  <div
                    className={styles['person-editor__related-card']}
                    key={relation.id}
                  >
                    <div className={styles['person-editor__form-heading']}>
                      <Typography
                        component="span"
                        variant="inherit"
                        className={styles['person-editor__attachment-name']}
                      >
                        {relation.name}
                      </Typography>
                      <Button
                        className={styles['person-editor__remove']}
                        variant="ghost"
                        size="none"
                        aria-label={`Удалить связь с ${relation.name}`}
                        onClick={() =>
                          update(
                            'relations',
                            draft.relations.filter(
                              ({ id }) => id !== relation.id,
                            ),
                          )
                        }
                      >
                        <Typography
                          component="span"
                          variant="inherit"
                          className={styles['person-editor__help']}
                        >
                          Удалить
                        </Typography>
                      </Button>
                    </div>
                    <div className={styles['person-editor__fields']}>
                      {(['relation', 'reverse'] as const).map((field) => {
                        const id = `person-relation-${relation.id}-${field}`;
                        return (
                          <div
                            key={field}
                            className={styles['person-editor__field']}
                          >
                            <Typography
                              component="label"
                              variant="inherit"
                              className={styles['person-editor__label']}
                              htmlFor={id}
                            >
                              {field === 'relation'
                                ? 'Кем приходится выбранный человек'
                                : 'Кем приходится подопечный'}
                            </Typography>
                            <select
                              className={styles['person-editor__control']}
                              id={id}
                              required
                              value={relation[field]}
                              onChange={(event) =>
                                updateRelation(relation.id, {
                                  [field]: event.target.value,
                                })
                              }
                            >
                              <option
                                className={styles['person-editor__option']}
                                value=""
                              >
                                Выберите вид связи
                              </option>
                              {Object.entries(relationLabels).map(
                                ([value, text]) => (
                                  <option
                                    key={value}
                                    className={styles['person-editor__option']}
                                    value={value}
                                  >
                                    {text}
                                  </option>
                                ),
                              )}
                            </select>
                          </div>
                        );
                      })}
                    </div>
                    <div className={styles['person-editor__field']}>
                      <Input
                        type="checkbox"
                        label="Связь проверена"
                        checked={relation.verified}
                        required
                        onChange={(event) =>
                          updateRelation(relation.id, {
                            verified: event.target.checked,
                          })
                        }
                      />
                    </div>
                  </div>
                ))}
                {errors.relations && (
                  <Typography
                    role="alert"
                    variant="inherit"
                    className={styles['person-editor__error']}
                  >
                    {errors.relations}
                  </Typography>
                )}
              </section>
              <section
                className={`${styles['person-editor__section']} ${styles['person-editor__section--divided']}`}
                aria-labelledby="person-files"
              >
                <div className={styles['person-editor__form-heading']}>
                  <Typography
                    component="h3"
                    variant="h3"
                    className={styles['person-editor__section-title']}
                    id="person-files"
                  >
                    Файлы
                  </Typography>
                  <Button
                    className={`${styles['person-editor__button']} ${styles['person-editor__button--secondary']}`}
                    variant="ghost"
                    size="none"
                    onClick={() => fileInput.current?.click()}
                  >
                    <img
                      className={styles['person-editor__icon']}
                      src={uploadUrl}
                      alt=""
                    />
                    <Typography
                      component="span"
                      variant="inherit"
                      className={styles['person-editor__button-label']}
                    >
                      Добавить файлы
                    </Typography>
                  </Button>
                  <Input
                    className={styles['person-editor__file-input']}
                    ref={fileInput}
                    type="file"
                    multiple
                    hidden
                    onChange={addFiles}
                  />
                </div>
                <Typography
                  variant="inherit"
                  className={styles['person-editor__help']}
                >
                  До 20 файлов, до 20 МБ каждый. Общий размер файлов должен быть
                  меньше 60 МБ.
                </Typography>
                {(fileError || errors.files) && (
                  <Typography
                    variant="inherit"
                    className={styles['person-editor__error']}
                    role="alert"
                  >
                    {fileError || errors.files}
                  </Typography>
                )}
                {draft.files.length === 0 && (
                  <Typography
                    variant="inherit"
                    className={styles['person-editor__help']}
                  >
                    Файлы пока не выбраны. Их можно приложить позднее в
                    карточке.
                  </Typography>
                )}
                {draft.files.map(({ file, category }, index) => (
                  <div
                    className={styles['person-editor__attachment']}
                    key={fileId(file)}
                  >
                    <Typography
                      component="span"
                      variant="inherit"
                      className={styles['person-editor__attachment-name']}
                    >
                      {file.name}
                    </Typography>
                    <select
                      className={styles['person-editor__control']}
                      aria-label={`Категория файла ${file.name}`}
                      value={category}
                      onChange={(event) => {
                        const next = event.target
                          .value as DraftAttachment['category'];
                        update(
                          'files',
                          draft.files.map((item, position) =>
                            position === index
                              ? { ...item, category: next }
                              : item,
                          ),
                        );
                      }}
                    >
                      {Object.entries(fileCategories).map(([value, label]) => (
                        <option
                          className={styles['person-editor__option']}
                          key={value}
                          value={value}
                        >
                          {label}
                        </option>
                      ))}
                    </select>
                    <Button
                      className={styles['person-editor__remove']}
                      variant="ghost"
                      size="none"
                      onClick={() =>
                        update(
                          'files',
                          draft.files.filter((item) => item.file !== file),
                        )
                      }
                    >
                      <Typography
                        component="span"
                        variant="inherit"
                        className={styles['person-editor__help']}
                      >
                        Удалить
                      </Typography>
                    </Button>
                  </div>
                ))}
              </section>
            </>
          )}

          {step === 3 && (
            <>
              <div className={styles['person-editor__preview']}>
                <span className={styles['person-editor__preview-avatar']}>
                  <img
                    className={styles['person-editor__preview-icon']}
                    src={personUrl}
                    alt=""
                  />
                </span>
                <div className={styles['person-editor__preview-copy']}>
                  <Typography
                    component="h3"
                    variant="h3"
                    className={styles['person-editor__section-title']}
                  >
                    {name}
                  </Typography>
                  <Typography
                    variant="inherit"
                    className={styles['person-editor__help']}
                  >
                    {cardType} ·{' '}
                    {draft.birthDate.split('-').reverse().join('.')} ·{' '}
                    {draft.city.trim() || 'Город не указан'}
                  </Typography>
                </div>
              </div>
              {renderSummary([
                ['Телефон', draft.phone.trim() || 'Не указан'],
                [
                  'Документ',
                  [
                    getDocument(draft),
                    draft.documentNumber.trim() ||
                      'Реквизиты можно дополнить позднее',
                  ].join(' · '),
                ],
                ['Подтверждённые связи', draft.relations.length],
                ['Файлы', draft.files.length],
              ])}
              {hasDuplicates ? (
                <section
                  className={styles['person-editor__related-card']}
                  aria-labelledby="person-duplicates"
                >
                  <Typography
                    component="h3"
                    variant="inherit"
                    id="person-duplicates"
                    className={styles['person-editor__section-title']}
                  >
                    Возможные совпадения
                  </Typography>
                  <ul className={styles['person-editor__duplicates']}>
                    {review?.candidates.map((candidate) => (
                      <Typography
                        component="li"
                        variant="inherit"
                        className={styles['person-editor__duplicate']}
                        key={candidate.id}
                      >
                        {candidate.number} · {candidate.name} ·{' '}
                        {candidate.dob.split('-').reverse().join('.')}
                      </Typography>
                    ))}
                  </ul>
                  <div className={styles['person-editor__field']}>
                    <Input
                      type="checkbox"
                      label="Проверил совпадения. Создать отдельную карточку"
                      checked={duplicateConfirmed}
                      disabled={Boolean(pending)}
                      onChange={(event) =>
                        setDuplicateConfirmed(event.target.checked)
                      }
                    />
                  </div>
                </section>
              ) : (
                <Typography
                  variant="inherit"
                  className={styles['person-editor__notice']}
                >
                  Возможных совпадений в реестре не найдено.
                </Typography>
              )}
            </>
          )}

          {requestError && (
            <Typography
              role="alert"
              variant="inherit"
              className={styles['person-editor__error']}
            >
              {requestError}
            </Typography>
          )}
          <div className={styles['person-editor__actions']}>
            <Button
              className={`${styles['person-editor__button']} ${styles['person-editor__button--secondary']}`}
              variant="ghost"
              size="none"
              disabled={step === 0 || Boolean(pending)}
              onClick={() => {
                setRequestError('');
                setStep(step - 1);
              }}
            >
              <img
                className={`${styles['person-editor__icon']} ${styles['person-editor__icon--back']}`}
                src={arrowUrl}
                alt=""
              />
              <Typography
                component="span"
                variant="inherit"
                className={styles['person-editor__button-label']}
              >
                Назад
              </Typography>
            </Button>
            <Button
              className={`${styles['person-editor__button']} ${styles['person-editor__button--primary']}`}
              variant="ghost"
              size="none"
              type="submit"
              disabled={
                Boolean(pending) ||
                (step === 3 && hasDuplicates && !duplicateConfirmed)
              }
            >
              <Typography
                component="span"
                variant="inherit"
                className={styles['person-editor__button-label']}
              >
                {pending === 'review'
                  ? 'Проверяем совпадения…'
                  : pending === 'save'
                    ? 'Сохраняем…'
                    : step === steps.length - 1
                      ? 'Создать карточку'
                      : 'Продолжить'}
              </Typography>
              <img
                className={styles['person-editor__icon']}
                src={step === steps.length - 1 ? checkUrl : arrowUrl}
                alt=""
              />
            </Button>
          </div>
        </form>
      </div>

      <footer className={styles['person-editor__footer']}>
        <Typography
          component="span"
          variant="inherit"
          className={styles['person-editor__footer-label']}
        >
          Создание карточки
        </Typography>
      </footer>
    </div>
  );
};
