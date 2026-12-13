/**
 * Доступ к возможностям Android-приложения (обёртка Capacitor, папка android-app).
 * Capacitor сам добавляет объект window.Capacitor; в обычном браузере его нет, и native === null.
 */
interface Plugins {
  App: {
    addListener(event: 'backButton', cb: () => void): unknown;
    minimizeApp(): Promise<void>;
  };
  Filesystem: {
    writeFile(o: { path: string; data: string; directory: 'CACHE'; encoding: 'utf8' }): Promise<{ uri: string }>;
  };
  Share: { share(o: { title: string; url: string; dialogTitle: string }): Promise<unknown> };
}

const cap = (window as { Capacitor?: { isNativePlatform?(): boolean; Plugins: Plugins } }).Capacitor;

export const native: Plugins | null = cap?.isNativePlatform?.() ? cap.Plugins : null;

/** Кнопка «Назад»: handler возвращает true, если нажатие обработано; иначе приложение сворачивается */
export function listenBackButton(handler: () => boolean) {
  native?.App.addListener('backButton', () => {
    if (!handler()) void native?.App.minimizeApp();
  });
}
