import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
}

const Card = ({ children }: CardProps) => (
  <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:p-6">
    {children}
  </div>
);

export default Card;
