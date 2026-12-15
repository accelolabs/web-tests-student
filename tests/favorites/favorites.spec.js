import { expect, test } from '../../fixtures/test.js';
import { AdListPage } from '../../pages/ad-list-page.js';

test('У гостя при первом открытии избранное пусто', async ({ page }) => {
  const list = new AdListPage(page);
  await list.openCatalog();

  await list.openFavorites();

  await expect(list.favoritesHeading).toHaveText('Избранное');
  await expect(list.favoritesEmpty).toBeVisible();
  await expect(list.cards).toHaveCount(0);
});

test('Гость добавляет объявление в избранное из каталога', async ({ page, createTestAd }) => {
  const ad = await createTestAd();
  const list = new AdListPage(page);
  await list.openCatalog();
  await list.searchCatalog(ad.title);

  await list.favoriteButton(ad.title).click();

  await expect(list.favoriteButton(ad.title)).toHaveAttribute('aria-pressed', 'true');
  await list.openFavorites();
  await expect(list.card(ad.title)).toBeVisible();
  await expect(list.cardLink(ad.title)).toHaveAttribute('href', `/advertisements/${ad.id}`);
});

test('Избранное гостя сохраняется после перезагрузки страницы', async ({ page, createTestAd }) => {
  const ad = await createTestAd();
  const list = new AdListPage(page);
  await list.openCatalog();
  await list.searchCatalog(ad.title);
  await list.favoriteButton(ad.title).click();
  await list.openFavorites();
  await expect(list.card(ad.title)).toBeVisible();

  await page.reload();

  await expect(list.card(ad.title)).toBeVisible();
  await expect(list.favoriteButton(ad.title)).toHaveAttribute('aria-pressed', 'true');
});

test('Гость удаляет объявление из избранного', async ({ page, createTestAd }) => {
  const ad = await createTestAd();
  const list = new AdListPage(page);
  await list.openCatalog();
  await list.searchCatalog(ad.title);
  await list.favoriteButton(ad.title).click();
  await list.openFavorites();

  await list.favoriteButton(ad.title).click();

  await expect(list.cards).toHaveCount(0);
  await list.openCatalog();
  await list.searchCatalog(ad.title);
  await expect(list.favoriteButton(ad.title)).toHaveAttribute('aria-pressed', 'false');
});

test('Поиск без совпадений скрывает карточки, а очистка запроса возвращает их', async ({ page, createTestAd }) => {
  const ads = [await createTestAd(), await createTestAd()];
  const list = new AdListPage(page);
  await list.openCatalog();
  for (const ad of ads) {
    await list.searchCatalog(ad.title);
    await list.favoriteButton(ad.title).click();
  }
  await list.openFavorites();

  await list.favoritesSearch.fill('несуществующее');

  await expect(list.cards).toHaveCount(0);
  await expect(list.favoritesEmpty).toBeVisible();

  await list.favoritesSearch.clear();

  for (const ad of ads) {
    await expect(list.card(ad.title)).toBeVisible();
    await expect(list.favoriteButton(ad.title)).toHaveAttribute('aria-pressed', 'true');
  }
});
