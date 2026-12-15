import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const photoPath = fileURLToPath(new URL('../assets/test-photo.png', import.meta.url));

export const adFixtures = {
  trackCreatedAd: async ({ sellerApi }, use) => {
    const adIds = new Set();
    await use((id) => adIds.add(id));

    if (adIds.size === 0) {
      return;
    }

    const api = await sellerApi();
    if (!api.ownerId) {
      throw new Error('Не удалось определить ID учебного продавца');
    }

    const errors = [];
    for (const id of adIds) {
      try {
        if (await api.getAdOwnerId(id) !== api.ownerId) {
          throw new Error('Объявление принадлежит другому пользователю');
        }
        await api.deleteAd(id);
      } catch (error) {
        errors.push(`${id}: ${error.message}`);
      }
    }
    if (errors.length) {
      throw new Error(`Не удалось удалить объявления:\n${errors.join('\n')}`);
    }
  },

  createTestAd: async ({ sellerApi, trackCreatedAd }, use) => {
    await use(async () => {
      const api = await sellerApi();
      const title = `Тест ${randomUUID()}`;
      const id = await api.createAd({
        title,
        description: 'Объявление для UI-теста избранного',
        price: 1000,
        quantity: 1,
        photoPath,
      });
      trackCreatedAd(id);
      return { id, title };
    });
  },
};
