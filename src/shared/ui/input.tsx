import { type ComponentProps, useId } from 'react';

import { Typography } from './typography';

type InputProps = ComponentProps<'input'> & {
  label?: string;
  error?: string;
};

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

  const isCheckbox = props.type === 'checkbox';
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

  const input = (
    <input
      {...props}
      id={inputId}
      className={classes}
      aria-invalid={error ? true : invalid}
      aria-describedby={descriptionIds || undefined}
    />
  );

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
