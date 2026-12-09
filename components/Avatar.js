import { initials } from '@/lib/util';

/** Round profile picture, or the person's initials if they haven't added a photo. */
export default function Avatar({ name, src, size = '' }) {
  const cls = `avatar${size ? ' ' + size : ''}`;
  if (src) return <img className={cls} src={src} alt={name ? `Photo of ${name}` : ''} loading="lazy" />;
  return <div className={cls} aria-hidden="true">{initials(name)}</div>;
}
