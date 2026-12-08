import type { ReactNode } from 'react';

interface PageProps {
  children: ReactNode;
  // Host screens use the whole width, like the other games; guest screens stay readable on a phone column.
  wide?: boolean;
}

export function Page({ children, wide = false }: PageProps) {
  const width = wide ? 'px-4 sm:px-6 lg:px-8' : 'max-w-5xl px-4';
  return <main className={`mx-auto flex w-full flex-col gap-6 py-6 ${width}`}>{children}</main>;
}
