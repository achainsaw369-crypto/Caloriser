import { useMemo, useState } from 'react';
import qrcode from 'qrcode-generator';
import { APK_LATEST_URL, DONATE_URL, MAIL, WEB_URL } from '../platform/links';

/** Верх настроек: поддержка проекта, QR-коды для скачивания, почта для отзывов */
export function SupportBlock() {
  const [donateQr, setDonateQr] = useState(false);
  const [share, setShare] = useState(false);
  return (
    <>
      <section className="card thanks">
        <h3>
          <span aria-hidden="true">❤</span> Поддержать проект
        </h3>
        <p>
          Счётчик бесплатный и без рекламы. Если он вам пригодился, поддержите проект, и я сделаю его ещё лучше. Спасибо!
        </p>
        <div className="row-gap">
          <a className="btn btn-support grow" href={DONATE_URL} target="_blank" rel="noopener noreferrer">
            Поддержать
          </a>
          <button className="btn btn-outline grow" aria-expanded={donateQr} onClick={() => setDonateQr(!donateQr)}>
            {donateQr ? 'Скрыть QR-код' : 'Показать QR-код'}
          </button>
        </div>
        {donateQr && <Qr text={DONATE_URL} label="QR-код для перевода" />}
      </section>

      <section className="card">
        <button className="btn btn-ghost full" aria-expanded={share} onClick={() => setShare(!share)}>
          {share ? 'Скрыть QR-коды' : '↗ Поделиться приложением'}
        </button>
        {share && (
          <>
            <p className="muted small">Наведите камеру другого телефона на код, чтобы скачать приложение.</p>
            <div className="share-grid">
              <ShareItem title="Для Android" url={APK_LATEST_URL} />
              <ShareItem title="Для iPhone (веб)" url={WEB_URL} />
            </div>
          </>
        )}
        <p className="muted small center">
          Предложения и пожелания:{' '}
          <a href={`mailto:${MAIL}?subject=${encodeURIComponent('Счётчик калорий')}`}>{MAIL}</a>
        </p>
      </section>
    </>
  );
}

function ShareItem({ title, url }: { title: string; url: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      prompt('Скопируйте ссылку:', url);
    }
  };
  return (
    <div className="share-item">
      <b>{title}</b>
      <Qr text={url} label={`QR-код: ${title}`} />
      <button className="link-btn" onClick={copy}>
        {copied ? 'Скопировано ✓' : 'Скопировать ссылку'}
      </button>
    </div>
  );
}

const QUIET = 4; // обязательное белое поле вокруг кода, в модулях

function Qr({ text, label }: { text: string; label: string }) {
  const { size, path } = useMemo(() => {
    const qr = qrcode(0, 'M');
    qr.addData(text);
    qr.make();
    const n = qr.getModuleCount();
    let d = '';
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) if (qr.isDark(y, x)) d += `M${x + QUIET} ${y + QUIET}h1v1h-1z`;
    }
    return { size: n + QUIET * 2, path: d };
  }, [text]);
  return (
    <svg className="qr" viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label} shapeRendering="crispEdges">
      <rect width={size} height={size} fill="#fff" />
      <path d={path} fill="#000" />
    </svg>
  );
}
