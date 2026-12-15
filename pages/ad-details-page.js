import { byMarker } from './by-marker.js';

export class AdDetailsPage {
  constructor(page) {
    this.title = byMarker(page, 'ad-title');
    this.description = byMarker(page, 'ad-description');
    this.price = byMarker(page, 'ad-price');
    this.quantity = byMarker(page, 'ad-quantity');
    this.photo = byMarker(page, 'ad-detail-page').locator('img').first();
  }
}
