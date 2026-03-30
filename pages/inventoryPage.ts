import type { Page, Locator } from '@playwright/test';
import { expect } from '@playwright/test';
import { BasePage } from './basePage';
import logger from '../utils/logger';

export type SortOption = 'az' | 'za' | 'lohi' | 'hilo';

export class InventoryPage extends BasePage {
  readonly pageTitle: Locator;
  readonly cartBadge: Locator;
  readonly cartLink: Locator;
  readonly sortDropdown: Locator;
  readonly inventoryItems: Locator;
  readonly burgerMenuButton: Locator;
  readonly logoutLink: Locator;
  readonly inventoryItemNames: Locator;
  readonly inventoryItemPrices: Locator;

  constructor(page: Page) {
    super(page);
    this.pageTitle = page.locator('[data-test="title"]');
    this.cartBadge = page.locator('[data-test="shopping-cart-badge"]');
    this.cartLink = page.locator('[data-test="shopping-cart-link"]');
    this.sortDropdown = page.locator('[data-test="product-sort-container"]');
    this.inventoryItems = page.locator('[data-test="inventory-item"]');
    this.burgerMenuButton = page.locator('#react-burger-menu-btn');
    this.logoutLink = page.locator('#logout_sidebar_link');
    this.inventoryItemNames = page.locator('[data-test="inventory-item-name"]');
    this.inventoryItemPrices = page.locator('[data-test="inventory-item-price"]');
  }

  async assertOnInventoryPage(): Promise<void> {
    await this.assertVisible(this.pageTitle);
    await expect(this.pageTitle).toHaveText('Products');
    logger.info('Inventory page loaded and verified');
  }

  async getProductCount(): Promise<number> {
    return this.inventoryItems.count();
  }

  async getProductNames(): Promise<string[]> {
    return this.inventoryItemNames.allTextContents();
  }

  async getProductPrices(): Promise<number[]> {
    const texts = await this.inventoryItemPrices.allTextContents();
    return texts.map((p) => parseFloat(p.replace('$', '')));
  }

  private toDataTestKey(productName: string): string {
    return productName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }

  async addProductToCart(productName: string): Promise<this> {
    logger.info(`Adding to cart: ${productName}`);
    await this.clickElement(
      this.page.locator(`[data-test="add-to-cart-${this.toDataTestKey(productName)}"]`)
    );
    return this;
  }

  async removeProductFromCart(productName: string): Promise<this> {
    logger.info(`Removing from cart: ${productName}`);
    await this.clickElement(
      this.page.locator(`[data-test="remove-${this.toDataTestKey(productName)}"]`)
    );
    return this;
  }

  async getCartCount(): Promise<number> {
    if (!(await this.cartBadge.isVisible())) return 0;
    return parseInt((await this.cartBadge.textContent()) ?? '0', 10);
  }

  async assertCartCount(expected: number): Promise<void> {
    if (expected === 0) {
      await expect(this.cartBadge).not.toBeVisible();
    } else {
      await expect(this.cartBadge).toHaveText(String(expected));
    }
    logger.info(`Cart count verified: ${expected}`);
  }

  async sortProducts(option: SortOption): Promise<this> {
    logger.info(`Sorting products by: ${option}`);
    await this.sortDropdown.selectOption(option);
    return this;
  }

  async goToCart(): Promise<void> {
    logger.info('Navigating to cart');
    await this.clickElement(this.cartLink);
  }

  async openProductDetail(productName: string): Promise<void> {
    logger.info(`Opening product detail: ${productName}`);
    await this.inventoryItemNames.filter({ hasText: productName }).click();
  }

  async logout(): Promise<void> {
    logger.info('Logging out via burger menu');
    await this.clickElement(this.burgerMenuButton);
    await this.clickElement(this.logoutLink);
  }
}
