import { origin } from '../configs/environment.js';

export async function signInSeller(request, credentials) {
  const response = await request.post('/api/v1/auth/login', {
    data: credentials,
  });

  if (!response.ok()) {
    throw new Error(`Вход в Testboard не удался. HTTP ${response.status()}`);
  }

  const { token, user } = await response.json();
  if (!token || !user?.id) {
    throw new Error('Testboard не вернул токен или ID продавца');
  }

  return { token, user, ownerId: user.id };
}

export async function applyAuthToLocalStorage(page, { token, user }) {
  await page.goto('/');
  await page.evaluate(({ origin, token, user }) => {
    if (location.origin !== origin) {
      throw new Error('Не удалось применить сессию: открылась страница другого источника');
    }
    localStorage.setItem('auth_token', token);
    localStorage.setItem('auth_user', JSON.stringify(user));
    localStorage.setItem('auth-storage', JSON.stringify({ state: { user, token }, version: 0 }));
  }, { origin, token, user });
  await page.reload();
}
