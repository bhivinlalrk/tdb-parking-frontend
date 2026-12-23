import type { MouseEvent, ReactNode } from 'react';

interface NavLinkProps {
  href: string;
  isCurrent: boolean;
  onNavigate: () => void;
  children: ReactNode;
}

/** A real link, so it can be opened in a new tab, that doesn't reload the page when clicked. */
const NavLink = ({ href, isCurrent, onNavigate, children }: NavLinkProps) => {
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (!isCurrent) onNavigate();
  };

  return (
    <a
      href={href}
      aria-current={isCurrent ? 'page' : undefined}
      onClick={handleClick}
      className={`flex min-h-11 items-center rounded-lg px-4 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
        isCurrent ? 'bg-white text-orange-900' : 'text-white hover:bg-white/15'
      }`}
    >
      {children}
    </a>
  );
};

export default NavLink;
