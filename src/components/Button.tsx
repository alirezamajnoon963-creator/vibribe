import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  loading?: boolean;
  variant?: 'primary' | 'ghost' | 'secondary';
}

export function Button({ children, className = '', disabled, loading, variant = 'primary', ...rest }: Props) {
  const base = 'btn-primary';
  const variantClass =
    variant === 'ghost' ? 'bg-transparent text-white border border-white/20' :
    variant === 'secondary' ? 'bg-surface-raised text-white' :
    '';
  return (
    <button
      className={`${base} ${variantClass} ${className} ${loading ? 'opacity-60 cursor-wait' : ''}`}
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? 'Loading...' : children}
    </button>
  );
}
