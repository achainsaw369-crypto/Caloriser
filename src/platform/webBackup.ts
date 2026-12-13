import { today } from '../core/dates';
import { store } from '../state';
import { native } from './native';

/** Сохраняет копию данных: на телефоне — через меню «Поделиться», на компьютере — скачивает файл */
export async function exportData() {
  const name = `calories-backup-${today()}.json`;
  const json = JSON.stringify(store.getSnapshot(), null, 2);

  if (native) {
    try {
      const { uri } = await native.Filesystem.writeFile({ path: name, data: json, directory: 'CACHE', encoding: 'utf8' });
      await native.Share.share({ title: 'Счётчик калорий', url: uri, dialogTitle: 'Сохранить копию' });
    } catch (e) {
      if (!/cancel/i.test(String((e as Error)?.message ?? e))) alert('Не удалось сохранить копию');
    }
    return;
  }

  const file = new File([json], name, { type: 'application/json' });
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
