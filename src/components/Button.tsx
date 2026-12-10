import type { ButtonHTMLAttributes } from 'react';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {}

export function Button({ children, className = '', disabled, ...rest }: Props) {
  return (
    <button className={`btn-primary ${className}`} disabled={disabled} {...rest}>
      {children}
    </button>
  );
}
