import { byMarker } from './by-marker.js';

export class CreateAdPage {
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Новое объявление', exact: true });
    this.loginHeading = page.getByRole('heading', { name: 'Вход в аккаунт', exact: true });
    this.title = byMarker(page, 'title-input');
    this.description = byMarker(page, 'description-input');
    this.price = byMarker(page, 'price-input');
    this.quantity = byMarker(page, 'quantity-input');
    this.photoPreview = byMarker(page, 'photo-gallery').locator('img').first();
  }

  async open() {
    await this.page.goto('/advertisements/create');
  }

  async fillForm({ title, description, price, quantity, photoPath }) {
    await this.title.fill(title);
    await this.description.fill(description);
    await this.price.fill(String(price));
    if (quantity !== undefined) {
      await byMarker(this.page, 'quantity-toggle').click();
      await this.quantity.fill(String(quantity));
    }
    await byMarker(this.page, 'photo-input').setInputFiles(photoPath);
  }

  async publish() {
    await byMarker(this.page, 'submit-button').click();
  }

  formError(field) {
    return byMarker(this.page, `${field}-error`).filter({ visible: true });
  }
}
