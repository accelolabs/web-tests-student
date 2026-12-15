import { byMarker } from './by-marker.js';

export class AdListPage {
  constructor(page) {
    this.page = page;
    this.cards = byMarker(page, 'advertisement-card');
    this.favoritesHeading = byMarker(page, 'favorites-title');
    this.favoritesSearch = byMarker(page, 'favorites-search');
    this.favoritesEmpty = page.getByText('В избранном пока пусто', { exact: true });
  }

  async openCatalog() {
    await this.page.goto('/');
  }

  async searchCatalog(title) {
    const search = byMarker(this.page, 'search-input');
    await search.fill(title);
    await search.press('Enter');
  }

  async openFavorites() {
    await byMarker(this.page, 'favorites-link-guest').click();
    await this.favoritesHeading.waitFor();
  }

  async openMyAds() {
    await byMarker(this.page, 'my-ads-link').click();
  }

  myAdTitle(title) {
    return byMarker(this.page, 'my-ad-card-title').and(this.page.getByRole('heading', { name: title, exact: true }));
  }

  card(title) {
    return this.cards.filter({ has: this.page.getByRole('heading', { name: title, exact: true }) });
  }

  cardLink(title) {
    return this.card(title).getByRole('link');
  }

  favoriteButton(title) {
    return byMarker(this.card(title), 'favorite-button');
  }
}
