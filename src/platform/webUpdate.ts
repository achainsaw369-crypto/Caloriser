import { useSyncExternalStore } from 'react';
import current from '../../version.json';
import { isMandatory, isNewer, parseVersionInfo, type VersionInfo } from '../core/version';
import { apkUrl, REPO, WEB_URL } from './links';
import { native } from './native';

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

async function getJson(url: string): Promise<unknown> {
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

/** Версия последнего выложенного APK */
async function latestApkVersion(): Promise<string> {
  const r = (await getJson(`https://api.github.com/repos/${REPO}/releases/latest`)) as {
    tag_name?: string;
    assets?: { name: string }[];
  };
  if (!r.assets?.some((a) => a.name.endsWith('.apk'))) throw new Error('В релизе нет APK');
  return (r.tag_name ?? '').replace(/^v/i, '');
}

/** building — версия объявлена, но APK для неё ещё собирается */
export type CheckResult = 'latest' | 'available' | 'building' | 'error';

export async function checkForUpdate(): Promise<CheckResult> {
  lastCheck = Date.now();
  try {
    // В APK рядом лежит его собственный version.json, поэтому там смотрим на сайт
    const info = parseVersionInfo(await getJson(`${native ? WEB_URL : './'}version.json?t=${Date.now()}`));
    if (!info) return 'error';
    if (!isNewer(info.version, VERSION)) {
      setAvailable(null);
      return 'latest';
    }
    if (native) {
      const apk = await latestApkVersion();
      if (!isNewer(apk, VERSION)) {
        setAvailable(null);
        return 'building';
      }
      // Предлагаем то, что действительно можно скачать; обязательность isMandatory сверит с этой версией
      setAvailable(apk === info.version ? info : { version: apk, minVersion: info.minVersion });
      return 'available';
    }
    setAvailable(info);
    return 'available';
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

export async function applyUpdate(info: VersionInfo) {
  if (native) {
    // Внешний адрес Capacitor открывает в браузере телефона, тот скачивает APK
    location.href = apkUrl(info.version);
    return;
  }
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
