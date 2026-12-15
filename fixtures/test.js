import { test as base } from '@playwright/test';
import { adFixtures } from './ads.js';
import { sellerFixtures } from './seller.js';

export { expect } from '@playwright/test';

export const test = base.extend(sellerFixtures).extend(adFixtures);
