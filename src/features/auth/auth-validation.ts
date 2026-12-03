const organizationFields = [
  'inn',
  'kpp',
  'ogrn',
  'full_name',
  'short_name',
  'address',
  'management_fio',
  'management_post',
] as const;

type OrganizationField = (typeof organizationFields)[number];

type Credentials = { phone: string; password: string };
export type LoginPayload = Credentials & { remember: boolean };
export type RegistrationPayload = Credentials &
  Record<OrganizationField, string> & {
    email: string;
    password_confirmation: string;
  };

export type AuthField = keyof (LoginPayload & RegistrationPayload);
export type FieldErrors = Partial<Record<AuthField, string>>;

const readField = (formData: FormData, name: AuthField) => {
  const value = formData.get(name);
  return typeof value === 'string' ? value : '';
};

const bytes = (value: string) => new TextEncoder().encode(value).length;

const validateCredentials = (formData: FormData) => {
  const phone = readField(formData, 'phone').replace(
    /[\p{White_Space}()-]/gu,
    '',
  );
  const password = readField(formData, 'password');
  const fieldErrors: FieldErrors = {};

  if (!/^\+[1-9][0-9]{7,14}$/.test(phone)) {
    fieldErrors.phone = 'Введите международный номер с плюсом и 8–15 цифрами.';
  }
  if (!password) {
    fieldErrors.password = 'Введите пароль.';
  } else if (bytes(password) > 72) {
    fieldErrors.password = 'Пароль должен занимать не больше 72 байт UTF-8.';
  }

  return { payload: { phone, password }, fieldErrors };
};

export const validateLogin = (formData: FormData) => {
  const { payload, fieldErrors } = validateCredentials(formData);
  return {
    payload: { ...payload, remember: formData.has('remember') },
    fieldErrors,
  };
};

export const validateRegistration = (formData: FormData) => {
  const { payload: credentials, fieldErrors } = validateCredentials(formData);
  const { password } = credentials;
  const email = readField(formData, 'email').trim();
  const password_confirmation = readField(formData, 'password_confirmation');
  const organization = Object.fromEntries(
    organizationFields.map((name) => [name, readField(formData, name).trim()]),
  ) as Record<OrganizationField, string>;

  const emailFormat = /^[^\s@<>]+@[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)*$/u;
  if (!emailFormat.test(email) || bytes(email) > 255) {
    fieldErrors.email = 'Введите корректный адрес электронной почты.';
  }
  if ([...password].length < 8 || !password.trim()) {
    fieldErrors.password =
      'Введите пароль из 8 или более символов, включая хотя бы один непробельный.';
  }
  if (!password_confirmation) {
    fieldErrors.password_confirmation = 'Повторите пароль.';
  } else if (password !== password_confirmation) {
    fieldErrors.password_confirmation = 'Пароли не совпадают.';
  }

  for (const name of organizationFields) {
    const value = organization[name];
    if (!value) {
      fieldErrors[name] = 'Заполните это поле.';
    } else if ([...value].length > 255 || /\p{Cc}/u.test(value)) {
      fieldErrors[name] = 'Введите до 255 символов без управляющих знаков.';
    }
  }

  return {
    payload: { ...credentials, ...organization, email, password_confirmation },
    fieldErrors,
  };
};
