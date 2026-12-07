import Script from 'next/script';
import { GatoPageView } from './GatoPageView';

/*
 * Счётчики подключаются только при наличии ID в env. Нет ID - нет кода.
 * Все события дополнительно пишутся в window.dataLayer (lib/analytics/events.ts).
 */
export function Analytics() {
  const ga = process.env.NEXT_PUBLIC_GA4_ID;
  const ym = process.env.NEXT_PUBLIC_YM_ID;
  const meta = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  // Трекер Gato: ключ сайта виден в коде страницы, секретом не является. Пиксель Gato включится, когда появится ID.
  const gatoKey = process.env.NEXT_PUBLIC_GATO_SITE_KEY || 'KD1Qrv1kDEpMP1re';
  const gatoPixel = process.env.NEXT_PUBLIC_GATO_PIXEL_ID;
  return (
    <>
      <Script id="gato-tracker" src={`https://t.gato.kz/s/${gatoKey}/t.js`} strategy="afterInteractive" async />
      <GatoPageView />
      {ga && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('config','${ga}');`}
          </Script>
        </>
      )}
      {ym && (
        <Script id="yandex-metrika-init" strategy="afterInteractive">
          {`(function(m,e,t,r,i,k,a){m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};m[i].l=1*new Date();k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)})(window,document,'script','https://mc.yandex.ru/metrika/tag.js','ym');ym(${Number(ym)},'init',{clickmap:true,trackLinks:true,accurateTrackBounce:true,webvisor:true});`}
        </Script>
      )}
      {meta && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${meta}');fbq('track','PageView');`}
        </Script>
      )}
      {gatoPixel && (
        <Script id="gato-pixel" strategy="afterInteractive">
          {gatoPixelCode(gatoPixel, Boolean(meta))}
        </Script>
      )}
    </>
  );
}

/*
 * Пиксель Meta от Gato. Если на сайте уже есть свой пиксель, его код не трогаем: добавляем init второго ID и trackSingle.
 * Purchase в браузере не отправляем: его шлёт сервер Gato по заказу Kaspi. InitiateCheckout с общим eventID склеится с серверным.
 */
function gatoPixelCode(pixel: string, ownPixel: boolean): string {
  const id = JSON.stringify(pixel);
  const base = ownPixel
    ? `fbq('init',${id});fbq('trackSingle',${id},'PageView');`
    : `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init',${id});fbq('track','PageView');`;
  const clicks = `window.addEventListener('click',function(e){var a=e.target&&e.target.closest?e.target.closest('[data-track]'):null;if(!a||typeof fbq!=='function')return;var type=a.getAttribute('data-track');if(type==='kaspi'){var eid='evt_'+Date.now()+'_'+Math.random().toString(36).slice(2,10);a.setAttribute('data-event-id',eid);var pid=a.getAttribute('data-product-id');fbq('trackSingle',${id},'InitiateCheckout',{value:parseInt(a.getAttribute('data-price'),10)||undefined,currency:'KZT',content_ids:pid?[pid]:undefined,content_type:'product'},{eventID:eid})}else if(type==='whatsapp'){fbq('trackSingle',${id},'Contact')}},true);`;
  return base + clicks;
}
