import { type FormEvent, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';

import { type AuthSession, getAuthErrors } from './auth-api';
import type {
  AuthField,
  FieldErrors,
  LoginPayload,
  RegistrationPayload,
} from './auth-validation';
import { useSession } from './session-context';

type AuthFormOptions<Payload> = {
  validate: (data: FormData) => { payload: Payload; fieldErrors: FieldErrors };
  submit: (payload: Payload, signal: AbortSignal) => Promise<AuthSession>;
};

export const useAuthForm = <
  Payload extends LoginPayload | RegistrationPayload,
>({
  validate,
  submit,
}: AuthFormOptions<Payload>) => {
  const navigate = useNavigate();
  const { startSession } = useSession();
  const request = useRef<AbortController>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState<string>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => () => request.current?.abort(), []);

  const handleChange = (event: FormEvent<HTMLFormElement>) => {
    const { target } = event;
    if (!(target instanceof HTMLInputElement)) return;

    const field = target.name as AuthField;
    setFieldErrors((current) => ({
      ...current,
      [field]: undefined,
      ...(field === 'password' ? { password_confirmation: undefined } : {}),
    }));
    setMessage(undefined);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (request.current) return;

    const form = event.currentTarget;
    const showFieldErrors = (errors: FieldErrors) => {
      setFieldErrors(errors);
      Array.from(form.querySelectorAll('input'))
        .find(({ name }) => errors[name as AuthField])
        ?.focus();
    };

    const { payload, fieldErrors } = validate(new FormData(form));
    setMessage(undefined);
    showFieldErrors(fieldErrors);
    if (Object.keys(fieldErrors).length) return;

    const controller = new AbortController();
    request.current = controller;
    setIsSubmitting(true);

    try {
      const session = await submit(payload, controller.signal);
      if (controller.signal.aborted) return;
      startSession(session);
      void navigate('/#people', { replace: true });
    } catch (error) {
      if (controller.signal.aborted) return;
      const fields = Object.keys(payload) as AuthField[];
      const result = getAuthErrors(error, fields);
      if (result.fieldErrors) showFieldErrors(result.fieldErrors);
      setMessage(result.message);
    } finally {
      request.current = null;
      if (!controller.signal.aborted) setIsSubmitting(false);
    }
  };

  const fieldProps = (name: AuthField) => ({
    name,
    error: fieldErrors[name],
    readOnly: isSubmitting,
  });

  return { handleSubmit, handleChange, fieldProps, isSubmitting, message };
};
