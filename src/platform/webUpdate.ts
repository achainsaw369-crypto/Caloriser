import { useSyncExternalStore } from 'react';
import current from '../../version.json';
import { isMandatory, isNewer, parseVersionInfo, type VersionInfo } from '../core/version';

export const VERSION = current.version;

const KEY = 'calorie-counter:update';
const RECHECK_MS = 5 * 60 * 1000;

/** Последние известные сведения о версии новее установленной (null — обновлений нет) */
let available: VersionInfo | null = readSaved();
let lastCheck = 0;
const listeners = new Set<() => void>();

// Сохраняем между запусками, чтобы обязательное обновление нельзя было обойти, отключив интернет
function readSaved(): VersionInfo | null {
  try {
    const info = parseVersionInfo(JSON.parse(localStorage.getItem(KEY) ?? 'null'));
    return info && isNewer(info.version, VERSION) ? info : null;
  } catch {
    return null;
  }
}

function setAvailable(info: VersionInfo | null) {
  available = info;
  try {
    if (info) localStorage.setItem(KEY, JSON.stringify(info));
    else localStorage.removeItem(KEY);
  } catch {
    /* хранилище недоступно — работаем без запоминания */
  }
  listeners.forEach((l) => l());
}

export type CheckResult = 'latest' | 'available' | 'error';

export async function checkForUpdate(): Promise<CheckResult> {
  lastCheck = Date.now();
  try {
    const res = await fetch(`./version.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return 'error';
    const info = parseVersionInfo(await res.json());
    if (!info) return 'error';
    const newer = isNewer(info.version, VERSION);
    setAvailable(newer ? info : null);
    return newer ? 'available' : 'latest';
  } catch {
    return 'error'; // нет связи — прежнее решение не меняем
  }
}

/** Проверка при запуске и при возвращении в приложение */
export function startUpdateChecks() {
  void checkForUpdate();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && Date.now() - lastCheck > RECHECK_MS) void checkForUpdate();
  });
}

export async function applyUpdate() {
  try {
    // Обновляем закэшированную страницу, чтобы и следующий запуск с иконки открыл новую версию
    await fetch(location.pathname, { cache: 'reload' });
  } catch {
    /* перезагрузка ниже всё равно попробует загрузить новую версию */
  }
  location.replace(`${location.pathname}?u=${Date.now()}`);
}

export function useUpdate() {
  const info = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => available,
  );
  return { info, mandatory: !!info && isMandatory(info, VERSION) };
}
