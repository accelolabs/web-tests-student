# UI-тесты Testboard

10 сценариев на JavaScript и Playwright. Пять проверяют публикацию объявлений, пять избранное.

## Настройка

Нужны Node.js 22.15 или новее и учебный аккаунт Testboard.

```bash
npm ci
npx playwright install chromium
```

Создайте локальный `.env` по образцу `.env.example` и заполните `E2E_USER_EMAIL` и `E2E_USER_PASSWORD`.

## Запуск

```bash
npm test
npx playwright show-report
```

```bash
npx playwright test tests/create tests/favorites --repeat-each=3
```

