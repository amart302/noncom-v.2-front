import { Link } from 'react-router';

import { login } from '@/features/auth/auth-api';
import { validateLogin } from '@/features/auth/auth-validation';
import { useAuthForm } from '@/features/auth/use-auth-form';
import { Button, Input, Typography } from '@/shared/ui';

export const SignInPage = () => {
  const { handleSubmit, handleChange, fieldProps, isSubmitting, message } =
    useAuthForm({ validate: validateLogin, submit: login });

  return (
    <form
      className="flex w-full max-w-sm flex-col gap-5 rounded-xl border border-border-subtle bg-menu-background p-5 sm:p-8"
      onSubmit={(event) => void handleSubmit(event)}
      onChange={handleChange}
      noValidate
    >
      <Typography component="h1" variant="h1">
        Вход
      </Typography>

      <Input
        {...fieldProps('phone')}
        label="Телефон"
        type="tel"
        autoComplete="username"
        required
      />
      <Input
        {...fieldProps('password')}
        label="Пароль"
        type="password"
        autoComplete="current-password"
        required
      />
      <Input
        name="remember"
        label="Запомнить меня"
        type="checkbox"
        error={fieldProps('remember').error}
        disabled={isSubmitting}
      />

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
          {isSubmitting ? 'Вход…' : 'Войти'}
        </Typography>
      </Button>

      <Typography
        component={Link}
        to="/#sign-up"
        variant="inherit"
        className="self-center text-center text-sm text-theme-accent underline underline-offset-4"
      >
        Зарегистрировать организацию
      </Typography>
    </form>
  );
};
