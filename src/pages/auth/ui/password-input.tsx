import { useState } from 'react';

import { Button, Input } from '@/shared/ui';

import eye from '../assets/eye.svg';

type PasswordInputProps = {
  autoComplete: 'current-password' | 'new-password';
  confirmation?: boolean;
};

export function PasswordInput({
  autoComplete,
  confirmation = false,
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <Input
      required
      inputSize="xl"
      name={confirmation ? 'passwordConfirmation' : 'password'}
      label={confirmation ? 'Подтверждение пароля' : 'Пароль'}
      placeholder={confirmation ? 'Повторите пароль' : 'Введите пароль'}
      type={visible ? 'text' : 'password'}
      autoComplete={autoComplete}
      endIcon={
        <Button
          variant="ghost"
          size="icon"
          className="size-8"
          aria-label={
            confirmation ? 'Показать подтверждение пароля' : 'Показать пароль'
          }
          aria-pressed={visible}
          onClick={() => setVisible(!visible)}
        >
          <img src={eye} alt="" />
        </Button>
      }
    />
  );
}
