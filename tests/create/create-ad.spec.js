import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { expect, test } from '../../fixtures/test.js';
import { AdDetailsPage } from '../../pages/ad-details-page.js';
import { AdListPage } from '../../pages/ad-list-page.js';
import { CreateAdPage } from '../../pages/create-ad-page.js';

const photoPath = fileURLToPath(new URL('../../assets/test-photo.png', import.meta.url));
const createAdPath = '/api/v1/advertisement';

function validAd() {
  return {
    title: `Тест ${randomUUID()}`,
    description: 'Описание тестового объявления',
    price: 1000,
    quantity: 2,
    photoPath,
  };
}

async function blockAndRecordCreateRequests(page) {
  const requests = [];
  await page.route((url) => url.pathname === createAdPath, async (route) => {
    if (route.request().method() === 'POST') {
      requests.push(`POST ${createAdPath}`);
      await route.abort();
      return;
    }
    await route.fallback();
  });
  return requests;
}

test('Пользователь публикует объявление и находит его в профиле и каталоге', async ({ authedPage, trackCreatedAd }) => {
  const form = new CreateAdPage(authedPage);
  const list = new AdListPage(authedPage);
  const details = new AdDetailsPage(authedPage);
  const ad = validAd();
  await form.open();
  await form.fillForm(ad);

  const [response] = await Promise.all([
    authedPage.waitForResponse((response) => response.request().method() === 'POST'
      && new URL(response.url()).pathname === createAdPath),
    form.publish(),
  ]);
  const { id } = await response.json();
  expect(id, `Публикация должна вернуть ID объявления (HTTP ${response.status()})`).toBeTruthy();
  trackCreatedAd(id);

  await list.openMyAds();
  await expect(list.myAdTitle(ad.title)).toBeVisible();

  await list.openCatalog();
  await list.searchCatalog(ad.title);
  await expect(list.card(ad.title)).toBeVisible();
  await list.cardLink(ad.title).click();

  await expect(details.title).toHaveText(ad.title);
  await expect(details.description).toHaveText(ad.description);
  await expect(details.price).toHaveText(`${ad.price.toLocaleString('ru-RU')} ₽`);
  await expect(details.quantity).toHaveText(`В наличии ${ad.quantity} шт.`);
  await expect(details.photo).toBeVisible();
});

test('Пустая форма публикации показывает три обязательные ошибки', async ({ authedPage }) => {
  const form = new CreateAdPage(authedPage);
  await form.open();

  await form.publish();

  await expect(form.heading).toBeVisible();
  await expect(form.formError('title')).toHaveText('Введите название объявления');
  await expect(form.formError('description')).toHaveText('Добавьте описание');
  await expect(form.formError('photo')).toHaveText('Загрузите хотя бы одну фотографию');
});

for (const { title, field, value, message } of [
  {
    title: 'Форма отклоняет цену 1 000 001 ₽',
    field: 'price',
    value: 1_000_001,
    message: 'Цена не должна превышать 1 000 000 ₽',
  },
  {
    title: 'Форма отклоняет количество 101',
    field: 'quantity',
    value: 101,
    message: 'Количество не должно превышать 100',
  },
]) {
  test(title, async ({ authedPage }) => {
    const form = new CreateAdPage(authedPage);
    const ad = { ...validAd(), [field]: value };
    await form.open();
    await form.fillForm(ad);
    const requests = await blockAndRecordCreateRequests(authedPage);

    await form.publish();

    await expect(form.formError(field)).toHaveText(message);
    await expect(form.title).toHaveValue(ad.title);
    await expect(form.description).toHaveValue(ad.description);
    await expect(form.price).toHaveValue(String(ad.price));
    await expect(form.quantity).toHaveValue(String(ad.quantity));
    await expect(form.photoPreview).toBeVisible();
    expect(requests, 'После ошибки валидации запрос на создание не должен отправляться').toEqual([]);
  });
}

test('Гость при открытии формы публикации попадает на страницу входа', async ({ page }) => {
  const form = new CreateAdPage(page);

  await form.open();

  await expect(page).toHaveURL((url) => url.pathname === '/auth/login');
  await expect(form.loginHeading).toBeVisible();
});
