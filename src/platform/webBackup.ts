import { today } from '../core/dates';
import { store } from '../state';

/** Сохраняет копию данных: на телефоне — через меню «Поделиться», на компьютере — скачивает файл */
export async function exportData() {
  const name = `calories-backup-${today()}.json`;
  const file = new File([JSON.stringify(store.getSnapshot(), null, 2)], name, { type: 'application/json' });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return;
    } catch (e) {
      if ((e as Error).name === 'AbortError') return; // пользователь закрыл меню
    }
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
