import { Link } from 'react-router';

import { Button, Card, Input, Typography } from '@/shared/ui';

import { PasswordInput } from './password-input';

const linkStyle = 'text-sm/5 font-medium hover:underline';

const titles = {
  login: 'Вход в кабинет',
  register: 'Регистрация',
  recovery: 'Восстановление пароля',
};

export function AuthPage({ mode }: { mode: keyof typeof titles }) {
  const recovery = mode === 'recovery';
  const register = mode === 'register';

  return (
    <Card
      component="form"
      aria-labelledby="auth-title"
      onSubmit={(event) => event.preventDefault()}
      className="flex w-full max-w-116 flex-col gap-6 rounded-[20px] p-5 shadow-[0_12px_40px_#1726401a] sm:p-8"
    >
      <Typography
        id="auth-title"
        component="h1"
        className="text-[32px]/10 font-bold"
      >
        {titles[mode]}
      </Typography>
      <div className="flex flex-col items-center gap-4">
        <Input
          required
          inputSize="xl"
          type="email"
          name="email"
          label="Электронная почта"
          placeholder="name@example.org"
          autoComplete="email"
        />
        {!recovery && (
          <PasswordInput
            autoComplete={register ? 'new-password' : 'current-password'}
          />
        )}
        {register && <PasswordInput confirmation autoComplete="new-password" />}
        {mode === 'login' && (
          <Button
            component={Link}
            to="/forgot-password"
            variant="link"
            className={linkStyle}
          >
            Забыли пароль?
          </Button>
        )}
      </div>
      <div className="pt-3">
        <Button type="submit" size="xl" className="w-full">
          {recovery
            ? 'Отправить ссылку'
            : register
              ? 'Зарегистрироваться'
              : 'Войти'}
        </Button>
      </div>
      {recovery ? (
        <Button
          component={Link}
          to="/login"
          variant="link"
          className={`self-center ${linkStyle}`}
        >
          Вернуться ко входу
        </Button>
      ) : (
        <Typography className="flex flex-wrap items-center justify-center gap-1 leading-5 text-(--text-secondary)">
          {register ? 'Уже есть аккаунт?' : 'Нет аккаунта?'}
          <Button
            component={Link}
            to={register ? '/login' : '/register'}
            variant="link"
            className={linkStyle}
          >
            {register ? 'Войти' : 'Зарегистрироваться'}
          </Button>
        </Typography>
      )}
    </Card>
  );
}
