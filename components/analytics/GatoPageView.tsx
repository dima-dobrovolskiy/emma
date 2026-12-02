'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

type W = Window & { kaspiTrack?: (name: string, data: Record<string, unknown>) => void };

/**
 * Сайт меняет страницы без перезагрузки, а скрипт Трекера шлёт визит только при полной загрузке.
 * На каждую смену маршрута отправляем page_view сами; первую загрузку пропускаем, её уже отправил скрипт.
 * Код и цену товара берём из data-атрибутов body: их ставит ModelView, на остальных страницах их нет.
 */
export function GatoPageView() {
  const pathname = usePathname();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const { productId, price } = document.body.dataset;
    (window as W).kaspiTrack?.('page_view', { product_id: productId ?? null, price: price ? Number(price) : null });
  }, [pathname]);
  return null;
}
