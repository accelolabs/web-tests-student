import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';

const envFile = new URL('../.env', import.meta.url);
if (existsSync(envFile)) {
  loadEnvFile(envFile);
}

export const baseURL = process.env.BASE_URL || 'https://testboard.avito.com';
const { origin, protocol } = new URL(baseURL);
export { origin };

if (!['http:', 'https:'].includes(protocol)) {
  throw new Error('BASE_URL должен использовать http или https');
}

export function getSellerCredentials() {
  const email = process.env.E2E_USER_EMAIL?.trim();
  const password = process.env.E2E_USER_PASSWORD;

  if (!email || !password) {
    throw new Error('Укажите корректный E2E_USER_EMAIL и заполните E2E_USER_PASSWORD в .env');
  }

  return { email, password };
}
