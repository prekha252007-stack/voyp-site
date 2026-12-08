'use client';
import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

/** Section menu that underlines the section you're in, and scrolls it into view on phones. */
export default function NavLinks({ sections }) {
  const path = usePathname() || '';
  const activeRef = useRef(null);
  const items = [...sections.map((s) => ({ href: `/section/${s.slug}`, name: s.name })), { href: '/writers', name: 'Writers' }];

  useEffect(() => {
    const el = activeRef.current;
    const bar = el?.parentElement;
    if (!el || !bar || bar.scrollWidth <= bar.clientWidth) return;
    bar.scrollLeft = el.offsetLeft - (bar.clientWidth - el.offsetWidth) / 2;
  }, [path]);

  return items.map((it) => {
    const on = path === it.href || path.startsWith(it.href + '/');
    return (
      <Link
        key={it.href}
        href={it.href}
        ref={on ? activeRef : undefined}
        className={on ? 'on' : undefined}
        aria-current={on ? 'page' : undefined}
      >
        {it.name}
      </Link>
    );
  });
}
