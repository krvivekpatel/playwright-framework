import type { Page, Locator } from '@playwright/test';
import { expect } from '@playwright/test';
import { BasePage } from './basePage';
import logger from '../utils/logger';

export interface CartItem {
  name: string;
  quantity: number;
  price: number;
}

export class CartPage extends BasePage {
  readonly pageTitle: Locator;
  readonly cartItems: Locator;
  readonly checkoutButton: Locator;
  readonly continueShoppingButton: Locator;

  constructor(page: Page) {
    super(page);
    this.pageTitle = page.locator('[data-test="title"]');
    this.cartItems = page.locator('[data-test="cart-item"]');
    this.checkoutButton = page.locator('[data-test="checkout"]');
    this.continueShoppingButton = page.locator('[data-test="continue-shopping"]');
  }

  async assertOnCartPage(): Promise<void> {
    await this.assertVisible(this.pageTitle);
    await expect(this.pageTitle).toHaveText('Your Cart');
    logger.info('Cart page loaded and verified');
  }

  async getCartItemCount(): Promise<number> {
    return this.cartItems.count();
  }

  async getCartItems(): Promise<CartItem[]> {
    const count = await this.cartItems.count();
    const items: CartItem[] = [];
    for (let i = 0; i < count; i++) {
      const item = this.cartItems.nth(i);
      const name = (await item.locator('[data-test="inventory-item-name"]').textContent()) ?? '';
      const quantity = parseInt(
        (await item.locator('[data-test="item-quantity"]').textContent()) ?? '1',
        10
      );
      const priceText =
        (await item.locator('[data-test="inventory-item-price"]').textContent()) ?? '0';
      const price = parseFloat(priceText.replace('$', ''));
      items.push({ name, quantity, price });
    }
    return items;
  }

  async assertItemInCart(productName: string): Promise<void> {
    await expect(
      this.page.locator('[data-test="inventory-item-name"]').filter({ hasText: productName })
    ).toBeVisible();
    logger.info(`Verified item present in cart: ${productName}`);
  }

  async removeItem(productName: string): Promise<this> {
    const key = productName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    logger.info(`Removing from cart: ${productName}`);
    await this.page.locator(`[data-test="remove-${key}"]`).click();
    return this;
  }

  async proceedToCheckout(): Promise<void> {
    logger.info('Proceeding to checkout');
    await this.clickElement(this.checkoutButton);
  }

  async continueShopping(): Promise<void> {
    logger.info('Returning to inventory');
    await this.clickElement(this.continueShoppingButton);
  }
}
