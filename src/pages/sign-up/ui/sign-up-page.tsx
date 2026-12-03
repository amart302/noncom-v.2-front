import { Link } from 'react-router';

import { register } from '@/features/auth/auth-api';
import { validateRegistration } from '@/features/auth/auth-validation';
import { useAuthForm } from '@/features/auth/use-auth-form';
import { Button, Input, Typography } from '@/shared/ui';

export const SignUpPage = () => {
  const { handleSubmit, handleChange, fieldProps, isSubmitting, message } =
    useAuthForm({ validate: validateRegistration, submit: register });

  return (
    <form
      className="flex w-full max-w-2xl flex-col gap-6 rounded-xl border border-border-subtle bg-menu-background p-5 sm:p-8"
      onSubmit={(event) => void handleSubmit(event)}
      onChange={handleChange}
      noValidate
    >
      <Typography component="h1" variant="h1" className="wrap-break-word">
        Регистрация
      </Typography>

      <div
        role="group"
        aria-labelledby="sign-up-credentials"
        className="grid gap-3"
      >
        <Typography component="h2" variant="h5" id="sign-up-credentials">
          Данные для входа
        </Typography>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            {...fieldProps('phone')}
            label="Телефон"
            type="tel"
            autoComplete="tel"
            required
          />
          <Input
            {...fieldProps('email')}
            label="Электронная почта"
            type="email"
            autoComplete="email"
            required
          />
          <Input
            {...fieldProps('password')}
            label="Пароль"
            type="password"
            autoComplete="new-password"
            required
          />
          <Input
            {...fieldProps('password_confirmation')}
            label="Подтверждение пароля"
            type="password"
            autoComplete="new-password"
            required
          />
        </div>
      </div>

      <div
        role="group"
        aria-labelledby="sign-up-organization"
        className="grid gap-3"
      >
        <Typography component="h2" variant="h5" id="sign-up-organization">
          Данные организации
        </Typography>
        <div className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              {...fieldProps('inn')}
              label="ИНН"
              inputMode="numeric"
              required
            />
            <Input {...fieldProps('kpp')} label="КПП" required />
            <Input
              {...fieldProps('ogrn')}
              label="ОГРН"
              inputMode="numeric"
              required
            />
          </div>
          <Input
            {...fieldProps('full_name')}
            label="Полное наименование"
            autoComplete="organization"
            required
          />
          <Input
            {...fieldProps('short_name')}
            label="Краткое наименование"
            required
          />
          <Input
            {...fieldProps('address')}
            label="Адрес"
            autoComplete="street-address"
            required
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              {...fieldProps('management_fio')}
              label="ФИО руководителя"
              required
            />
            <Input
              {...fieldProps('management_post')}
              label="Должность руководителя"
              required
            />
          </div>
        </div>
      </div>

      {message && (
        <Typography
          role="alert"
          variant="inherit"
          className="text-sm text-red-600"
        >
          {message}
        </Typography>
      )}

      <Button type="submit" className="justify-center" disabled={isSubmitting}>
        <Typography component="span" variant="inherit">
          {isSubmitting ? 'Регистрация…' : 'Зарегистрироваться'}
        </Typography>
      </Button>

      <Typography
        component={Link}
        to="/#sign-in"
        variant="inherit"
        className="self-center text-center text-sm text-theme-accent underline underline-offset-4"
      >
        Уже есть аккаунт? Войти
      </Typography>
    </form>
  );
};
