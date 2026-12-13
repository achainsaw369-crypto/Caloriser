import { useState } from 'react';
import type { VersionInfo } from '../core/version';
import { applyUpdate, checkForUpdate, useUpdate, VERSION, type CheckResult } from '../platform/webUpdate';
import { exportData } from '../platform/webBackup';
import { native } from '../platform/native';

const INSTALL_HINT = 'Откройте скачанный файл и нажмите «Установить». Новая версия встанет поверх старой, записи сохранятся.';

const STATUS: Record<'idle' | 'checking' | CheckResult, string> = {
  idle: `Версия ${VERSION}${native ? ' · Android' : ''}`,
  checking: `Версия ${VERSION}`,
  available: `Версия ${VERSION}`,
  latest: `Установлена последняя версия ${VERSION}`,
  building: `Версия ${VERSION}. Новая версия ещё собирается, проверьте через несколько минут.`,
  error: `Версия ${VERSION}. Не удалось проверить обновления, попробуйте позже.`,
};

/** Раздел «Версия» в настройках */
export function UpdateSettings() {
  const { info } = useUpdate();
  const [status, setStatus] = useState<'idle' | 'checking' | CheckResult>('idle');

  const check = async () => {
    setStatus('checking');
    setStatus(await checkForUpdate());
  };

  return (
    <section className="card">
      <h3>Версия приложения</h3>
      {info ? (
        <>
          <p>
            Доступна версия <b>{info.version}</b>, у вас {VERSION}.
          </p>
          {info.notes && <p className="muted small">{info.notes}</p>}
          <UpdateButton info={info} />
          {native && <p className="muted small">{INSTALL_HINT}</p>}
        </>
      ) : (
        <>
          <p role="status">{STATUS[status]}</p>
          <button className="btn btn-ghost full" disabled={status === 'checking'} onClick={check}>
            {status === 'checking' ? 'Проверяю…' : 'Проверить обновления'}
          </button>
        </>
      )}
    </section>
  );
}

/** Экран обязательного обновления: закрывает приложение, пока версия не обновлена */
export function ForceUpdate({ info }: { info: VersionInfo }) {
  return (
    <main className="force">
      <img src="./icon-192.png" width="88" height="88" alt="" />
      <h1>Нужно обновить приложение</h1>
      <p>
        Вышла версия {info.version}. Ваша версия {VERSION} больше не поддерживается. Все записи сохранятся.
      </p>
      {info.notes && <p className="muted">{info.notes}</p>}
      <UpdateButton info={info} />
      <button className="btn btn-ghost full" onClick={() => void exportData()}>
        Сохранить копию данных
      </button>
      <p className="muted small">
        {native ? INSTALL_HINT : 'Если после обновления это окно не исчезло, подождите пару минут и нажмите ещё раз.'}
      </p>
    </main>
  );
}

function UpdateButton({ info }: { info: VersionInfo }) {
  const [busy, setBusy] = useState(false);
  return (
    <button
      className="btn btn-primary full"
      disabled={busy}
      onClick={() => {
        setBusy(!native); // Android: скачивание идёт в браузере, кнопка остаётся доступной
        void applyUpdate(info);
      }}
    >
      {busy ? 'Обновляю…' : native ? `Скачать версию ${info.version}` : 'Обновить'}
    </button>
  );
}
