'use client';

import Link from 'next/link';
import { useState, useSyncExternalStore } from 'react';
import { t } from '@/lib/i18n';

const KEY = 'cookie_notice_ok';

/** Уведомление о cookie и счётчиках: один раз, до нажатия «Хорошо». Счётчики работают и до него. */
function seen(): boolean {
  try {
    return Boolean(localStorage.getItem(KEY));
  } catch {
    return false;
  }
}

export function CookieNotice() {
  const [closed, setClosed] = useState(false);
  // На сервере и при гидрации считаем «уже видел», чтобы не мигать; в браузере читаем хранилище.
  const alreadySeen = useSyncExternalStore(
    () => () => {},
    seen,
    () => true,
  );
  const show = !closed && !alreadySeen;
  if (!show) return null;
  const close = () => {
    try {
      localStorage.setItem(KEY, '1');
    } catch {
      // без хранилища уведомление покажется снова: это не ошибка
    }
    setClosed(true);
  };
  return (
    <div
      role="region"
      aria-label={t('cookie.more')}
      className="fixed inset-x-3 bottom-3 z-40 rounded-[var(--radius-card)] bg-surface p-4 text-sm shadow-[var(--shadow-bar)] md:inset-x-auto md:bottom-4 md:left-4 md:max-w-sm"
    >
      <p className="text-ink-2">
        {t('cookie.text')}{' '}
        <Link href="/konfidentsialnost" className="font-semibold text-accent underline underline-offset-4">
          {t('cookie.more')}
        </Link>
      </p>
      <button type="button" onClick={close} className="btn btn-secondary mt-3 min-h-11 w-full">
        {t('cookie.ok')}
      </button>
    </div>
  );
}
