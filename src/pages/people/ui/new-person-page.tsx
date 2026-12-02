import {
  type ChangeEvent,
  type SubmitEvent,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router';

import { Button, Input, Typography } from '@/shared/ui';

import arrowUrl from '../assets/arrow.svg';
import checkUrl from '../assets/check.svg';
import chevronUrl from '../assets/chevron.svg';
import personUrl from '../assets/person.svg';
import uploadUrl from '../assets/upload.svg';
import styles from './new-person-page.module.scss';
import type { PeopleWorkspaceContext } from './people-workspace';
import { demoFund, getDocument, type PersonDraft, steps } from './person-draft';

type TextKey = {
  [Key in keyof PersonDraft]: PersonDraft[Key] extends string ? Key : never;
}[keyof PersonDraft];

type Field = {
  key: TextKey;
  label: string;
  type?: 'date' | 'tel';
  wide?: boolean;
  required?: boolean;
  options?: string[];
};

const basicFields: Field[] = [
  { key: 'name', label: 'Фамилия, имя, отчество', wide: true, required: true },
  { key: 'birthDate', label: 'Дата рождения', type: 'date', required: true },
  { key: 'phone', label: 'Телефон', type: 'tel' },
  { key: 'city', label: 'Населённый пункт' },
  { key: 'gender', label: 'Пол', options: ['Не указан', 'Женский', 'Мужской'] },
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
  { key: 'representative', label: 'ФИО законного представителя' },
  { key: 'representativePhone', label: 'Телефон представителя', type: 'tel' },
];

const dateFormatter = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'long' });
const fileId = (file: File) => `${file.name}:${file.size}:${file.lastModified}`;

export function NewPersonPage() {
  const { people, draft, setDraft, saveDraft } =
    useOutletContext<PeopleWorkspaceContext>();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [fileError, setFileError] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  const previousStep = useRef(step);
  const fileInput = useRef<HTMLInputElement>(null);
  const cardType = draft.child ? 'Ребёнок' : 'Взрослый';
  const name = draft.name.trim();
  const relatedPeople = people.filter((person) =>
    draft.relatedIds.includes(person.id),
  );
  const normalize = (value: string) =>
    value.trim().replace(/\s+/g, ' ').toLocaleLowerCase('ru');
  const possibleMatch =
    Boolean(name) &&
    people.some((person) => normalize(person.name) === normalize(name));

  useEffect(() => {
    window.scrollTo(0, 0);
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
  };

  const continueForm = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (step < steps.length - 1) {
      setStep(step + 1);
      return;
    }
    if (!name || !draft.birthDate) {
      setStep(0);
      return;
    }
    saveDraft();
    void navigate('/#people');
  };

  const addFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(event.currentTarget.files ?? []);
    const valid = picked.filter((file) => file.size <= 20 * 1024 * 1024);
    setFileError(
      valid.length === picked.length ? '' : 'Файлы больше 20 МБ пропущены.',
    );
    setDraft((current) => ({
      ...current,
      files: Array.from(
        new Map(
          [...current.files, ...valid].map((file) => [fileId(file), file]),
        ).values(),
      ),
    }));
    event.currentTarget.value = '';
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
            value={key === 'document' ? getDocument(draft) : draft[key]}
            onChange={(event) => update(key, event.target.value)}
          >
            {options.map((option, index) => (
              <option
                className={styles['person-editor__option']}
                key={option}
                value={key === 'gender' && index === 0 ? '' : option}
              >
                {option}
              </option>
            ))}
          </select>
        ) : (
          <Input
            id={`person-${key}`}
            className={styles['person-editor__control']}
            type={type}
            required={required}
            pattern={key === 'name' ? '.*\\S.*' : undefined}
            value={draft[key]}
            onChange={(event) => update(key, event.target.value)}
          />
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
        Сначала проверьте человека в общей базе. Все поля в этом прототипе
        заполняются демонстрационными сведениями.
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
        <form className={styles['person-editor__form']} onSubmit={continueForm}>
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
                  options: draft.child
                    ? [
                        'Свидетельство о рождении',
                        'Паспорт РФ',
                        'Другой документ',
                      ]
                    : ['Паспорт РФ', 'Иностранный паспорт', 'Другой документ'],
                })}
                {documentFields.map(renderField)}
              </div>
              {draft.child && (
                <section
                  className={styles['person-editor__section']}
                  aria-labelledby="person-representative"
                >
                  <Typography
                    component="h3"
                    variant="h3"
                    className={styles['person-editor__section-title']}
                    id="person-representative"
                  >
                    Законный представитель
                  </Typography>
                  <div className={styles['person-editor__fields']}>
                    {representativeFields.map(renderField)}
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
                      if (event.target.value)
                        update('relatedIds', [
                          ...draft.relatedIds,
                          event.target.value,
                        ]);
                    }}
                  >
                    <option
                      className={styles['person-editor__option']}
                      value=""
                    >
                      Выберите человека
                    </option>
                    {people
                      .filter((person) => !draft.relatedIds.includes(person.id))
                      .map((person) => (
                        <option
                          className={styles['person-editor__option']}
                          key={person.id}
                          value={person.id}
                        >
                          {person.name} · {person.id}
                        </option>
                      ))}
                  </select>
                </div>
                {relatedPeople.map((person) => (
                  <div
                    className={styles['person-editor__attachment']}
                    key={person.id}
                  >
                    <Typography
                      component="span"
                      variant="inherit"
                      className={styles['person-editor__attachment-name']}
                    >
                      {person.name}
                    </Typography>
                    <Button
                      className={styles['person-editor__remove']}
                      variant="ghost"
                      size="none"
                      onClick={() =>
                        update(
                          'relatedIds',
                          draft.relatedIds.filter((id) => id !== person.id),
                        )
                      }
                    >
                      Удалить
                    </Button>
                  </div>
                ))}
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
                    Добавить файлы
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
                  Документ личности, медицинские документы, справки или
                  согласия. Только демонстрационные файлы, до 20 МБ каждый.
                </Typography>
                {fileError && (
                  <Typography
                    variant="inherit"
                    className={styles['person-editor__help']}
                    role="alert"
                  >
                    {fileError}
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
                {draft.files.map((file) => (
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
                    <Button
                      className={styles['person-editor__remove']}
                      variant="ghost"
                      size="none"
                      onClick={() =>
                        update(
                          'files',
                          draft.files.filter((item) => item !== file),
                        )
                      }
                    >
                      Удалить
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
                ['Подтверждённые связи', relatedPeople.length],
                ['Файлы', draft.files.length],
                ['Создающий фонд', demoFund],
              ])}
              <Typography
                variant="inherit"
                className={`${styles['person-editor__notice']} ${styles['person-editor__notice--match']}`}
              >
                {possibleMatch
                  ? 'В демо-базе есть карточка с таким ФИО. Проверьте её перед сохранением.'
                  : 'По введённым данным возможных совпадений в демо-базе не найдено.'}
              </Typography>
              <Typography
                variant="inherit"
                className={styles['person-editor__notice']}
              >
                Карточка будет доступна в демо-реестре до окончания работы с
                разделом.
              </Typography>
            </>
          )}

          <div className={styles['person-editor__actions']}>
            <Button
              className={`${styles['person-editor__button']} ${styles['person-editor__button--secondary']}`}
              variant="ghost"
              size="none"
              disabled={step === 0}
              onClick={() => setStep(step - 1)}
            >
              <img
                className={`${styles['person-editor__icon']} ${styles['person-editor__icon--back']}`}
                src={arrowUrl}
                alt=""
              />{' '}
              Назад
            </Button>
            <Button
              className={`${styles['person-editor__button']} ${styles['person-editor__button--primary']}`}
              variant="ghost"
              size="none"
              type="submit"
            >
              {step === steps.length - 1 ? 'Создать карточку' : 'Продолжить'}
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
        <Typography
          component="span"
          variant="inherit"
          className={styles['person-editor__footer-label']}
        >
          Демонстрационные данные
        </Typography>
      </footer>
    </div>
  );
}
