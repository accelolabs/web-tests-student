import { getSellerCredentials } from '../configs/environment.js';
import { createAdsApi } from '../helpers/testboard-ads.js';
import { applyAuthToLocalStorage, signInSeller } from '../helpers/testboard-auth.js';

export const sellerFixtures = {
  sellerApi: async ({ request }, use) => {
    let session;
    await use(() => (session ??= createAdsApi(request, getSellerCredentials())));
  },

  authedPage: async ({ page, request }, use) => {
    const session = await signInSeller(request, getSellerCredentials());
    await applyAuthToLocalStorage(page, session);
    await use(page);
  },
};
