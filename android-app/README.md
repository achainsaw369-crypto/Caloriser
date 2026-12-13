# Android-версия «Счётчика калорий»

Обёртка (Capacitor) над тем же веб-приложением. Руками её собирать не нужно:
`.github/workflows/android.yml` на GitHub сам собирает и подписывает APK и выкладывает его в раздел Releases.

- Новая версия: увеличьте `version` в `version.json` и загрузите изменения — сборка запустится сама.
- Последняя версия: https://github.com/achainsaw369-crypto/Caloriser/releases/latest/download/kalorii.apk
- Ключ подписи хранится только в секретах GitHub: `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`,
  `ANDROID_KEY_ALIAS` и, если пароль ключа отличается от пароля хранилища, `ANDROID_KEY_PASSWORD`.
  Ключ нельзя терять и менять: с другим ключом обновления поверх установленного приложения не встанут.
