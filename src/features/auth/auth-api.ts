import { isAxiosError } from 'axios';

import { apiClient } from '@/shared/api';

import type {
  AuthField,
  FieldErrors,
  LoginPayload,
  RegistrationPayload,
} from './auth-validation';

export type AuthSession = {
  token: string;
  expires_at: string;
};

export type CurrentSession = {
  user: {
    id: number;
    phone: string;
    email: string;
    organization_id?: number;
  };
  expires_at: string;
  device_name: string;
  remember: boolean;
};

export const getCurrentSession = async (token: string, signal: AbortSignal) => {
  const response = await apiClient.get<CurrentSession>('/v2/auth/me', {
    signal,
    headers: { Authorization: 'Bearer ' + token },
  });
  return response.data;
};

export const logout = async (token: string) => {
  await apiClient.post('/v2/auth/logout', undefined, {
    headers: { Authorization: 'Bearer ' + token },
  });
};

export const isUnauthorized = (error: unknown) =>
  isAxiosError(error) && error.response?.status === 401;

export const login = async (payload: LoginPayload, signal: AbortSignal) => {
  const response = await apiClient.post<AuthSession>(
    '/v2/auth/login',
    payload,
    {
      signal,
      headers: { Authorization: false },
    },
  );
  return response.data;
};

export const register = async (
  payload: RegistrationPayload,
  signal: AbortSignal,
) => {
  const response = await apiClient.post<AuthSession>(
    '/v2/auth/register',
    payload,
    {
      signal,
      headers: { Authorization: false },
    },
  );
  return response.data;
};

const fieldMessages: Record<string, string> = {
  required: 'Заполните это поле.',
  invalid_phone: 'Введите корректный номер телефона.',
  invalid_email: 'Введите корректный адрес электронной почты.',
  required_password_max_72_bytes: 'Введите пароль длиной до 72 байт UTF-8.',
  password_min_8_characters_max_72_bytes:
    'Пароль должен содержать минимум 8 символов и занимать до 72 байт UTF-8.',
  passwords_do_not_match: 'Пароли не совпадают.',
  required_string_max_255:
    'Введите от 1 до 255 символов без управляющих знаков.',
};

type ErrorBody = {
  code?: string;
  errors?: Partial<Record<AuthField, string>>;
};

export const getAuthErrors = (
  error: unknown,
  fields: readonly AuthField[],
): { fieldErrors?: FieldErrors; message?: string } => {
  if (!isAxiosError<ErrorBody>(error)) {
    return { message: 'Не удалось сохранить сессию. Попробуйте ещё раз.' };
  }
  if (!error.response) {
    return { message: 'Не удалось связаться с сервером. Попробуйте ещё раз.' };
  }

  const { status, data, headers } = error.response;
  if (status === 422) {
    const fieldErrors: FieldErrors = {};
    for (const name of fields) {
      const code = data?.errors?.[name];
      if (code) {
        fieldErrors[name] =
          fieldMessages[code] ?? 'Проверьте значение этого поля.';
      }
    }
    return Object.keys(fieldErrors).length
      ? { fieldErrors }
      : { message: 'Проверьте введённые данные.' };
  }
  if (status === 409 && data?.code === 'phone_taken') {
    return {
      fieldErrors: {
        phone: 'Этот телефон уже зарегистрирован. Попробуйте войти.',
      },
    };
  }
  if (status === 401) {
    return { message: 'Неверный телефон или пароль либо аккаунт неактивен.' };
  }
  if (status === 429) {
    const seconds = Number(headers['retry-after']);
    return {
      message:
        seconds > 0
          ? `Слишком много попыток. Повторите через ${Math.ceil(seconds)} сек.`
          : 'Слишком много запросов. Попробуйте чуть позже.',
    };
  }
  if (status === 413) {
    return { message: 'Данные формы превышают допустимый размер.' };
  }
  if (status >= 500) {
    return { message: 'Сервис временно недоступен. Попробуйте ещё раз.' };
  }

  return { message: 'Сервер отклонил запрос. Проверьте введённые данные.' };
};
