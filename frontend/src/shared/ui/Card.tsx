import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  label?: string;
}

/** Стеклянная карточка пульта, как в других играх. */
export function Card({ children, className = '', label }: CardProps) {
  return (
    <section
      aria-label={label}
      className={`flex flex-col gap-3 rounded-xl border border-line-strong bg-surface p-4 shadow-hard sm:p-5 ${className}`}
    >
      {children}
    </section>
  );
}
