/** Сведения об опубликованной версии (файл version.json) */
export interface VersionInfo {
  version: string;
  /** Версии ниже этой перестают работать и требуют обновления */
  minVersion: string;
  notes?: string;
}

const parts = (v: string) => v.split('.').map((x) => parseInt(x, 10) || 0);

/** true, если a новее b («1.10» новее «1.9») */
export function isNewer(a: string, b: string): boolean {
  const x = parts(a);
  const y = parts(b);
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const d = (x[i] ?? 0) - (y[i] ?? 0);
    if (d) return d > 0;
  }
  return false;
}

export function parseVersionInfo(raw: unknown): VersionInfo | null {
  const r = raw as Partial<VersionInfo> | null;
  if (!r || typeof r.version !== 'string') return null;
  return {
    version: r.version,
    minVersion: typeof r.minVersion === 'string' ? r.minVersion : '0',
    notes: typeof r.notes === 'string' ? r.notes : undefined,
  };
}

/**
 * Обязательно ли обновление. Если по ошибке минимальная версия указана выше
 * опубликованной, не блокируем: обновиться до неё всё равно нельзя.
 */
export function isMandatory(remote: VersionInfo, current: string): boolean {
  return !isNewer(remote.minVersion, remote.version) && isNewer(remote.minVersion, current);
}
