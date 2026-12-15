import { createReadStream } from 'node:fs';
import { signInSeller } from './testboard-auth.js';

const adsPath = '/api/v1/advertisement';

export async function createAdsApi(request, credentials) {
  const { ownerId, token } = await signInSeller(request, credentials);
  const headers = { Authorization: `Bearer ${token}` };

  return {
    ownerId,

    async createAd({ title, description, price, quantity, photoPath }) {
      const response = await request.post(adsPath, {
        headers,
        multipart: { title, description, price, quantity, photos: createReadStream(photoPath) },
      });
      if (!response.ok()) {
        const body = await response.json().catch(() => null);
        const reason = body?.message || body?.error || 'Testboard не указал причину';
        throw new Error(`Не удалось создать объявление. HTTP ${response.status()}. ${reason}`);
      }

      const { id } = await response.json();
      if (typeof id !== 'string' || !id) {
        throw new Error('Testboard не вернул ID созданного объявления');
      }
      return id;
    },

    async getAdOwnerId(id) {
      const response = await request.get(adsPath, { params: { id } });
      if (!response.ok()) {
        throw new Error(`Не удалось получить объявление ${id}. HTTP ${response.status()}`);
      }

      const { user_id: adOwnerId } = await response.json();
      if (typeof adOwnerId !== 'string' || !adOwnerId) {
        throw new Error(`Testboard не вернул ID владельца объявления ${id}`);
      }
      return adOwnerId;
    },

    async deleteAd(id) {
      const response = await request.delete(adsPath, { headers, params: { id } });
      if (!response.ok()) {
        throw new Error(`Не удалось удалить объявление ${id}. HTTP ${response.status()}`);
      }
    },
  };
}
