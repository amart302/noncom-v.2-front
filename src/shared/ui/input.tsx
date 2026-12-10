import { type ComponentProps, useId } from 'react';

import { Typography } from './typography';

type FieldProps = {
  label?: string;
  error?: string;
  className?: string;
};

type InputProps = FieldProps &
  (
    | ({ as?: 'input' } & ComponentProps<'input'>)
    | ({ as: 'select' } & ComponentProps<'select'>)
    | ({ as: 'textarea' } & ComponentProps<'textarea'>)
  );

export const Input = ({
  id,
  label,
  error,
  className,
  'aria-describedby': describedBy,
  'aria-invalid': invalid,
  ...props
}: InputProps) => {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;
  const descriptionIds = [describedBy, error ? errorId : undefined]
    .filter(Boolean)
    .join(' ');

  const isCheckbox =
    props.as !== 'textarea' &&
    props.as !== 'select' &&
    props.type === 'checkbox';
  const classes = [
    'disabled:opacity-50',
    isCheckbox
      ? 'size-4 shrink-0 accent-theme-accent'
      : 'w-full rounded-md border px-3 py-2',
    !isCheckbox && (error ? 'border-red-500' : 'border-slate-300'),
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const fieldAttributes = {
    id: inputId,
    className: classes,
    'aria-invalid': error ? true : invalid,
    'aria-describedby': descriptionIds || undefined,
  };
  const input = (() => {
    if (props.as === 'textarea') {
      const { as: Tag, ...field } = props;
      return <Tag {...field} {...fieldAttributes} />;
    }
    if (props.as === 'select') {
      const { as: Tag, ...field } = props;
      return <Tag {...field} {...fieldAttributes} />;
    }
    const { as: Tag = 'input', ...field } = props;
    return <Tag {...field} {...fieldAttributes} />;
  })();

  if (props.hidden === true && !label && !error) return input;

  return (
    <div className="flex flex-col gap-1">
      {label && isCheckbox ? (
        <Typography
          component="label"
          variant="inherit"
          className="flex w-fit items-center gap-2"
        >
          {input}
          {label}
        </Typography>
      ) : (
        <>
          {label && (
            <Typography component="label" variant="inherit" htmlFor={inputId}>
              {label}
            </Typography>
          )}
          {input}
        </>
      )}
      {error && (
        <Typography
          variant="inherit"
          id={errorId}
          className="text-sm text-red-600"
        >
          {error}
        </Typography>
      )}
    </div>
  );
};
