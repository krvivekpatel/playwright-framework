import type { Page, Locator } from '@playwright/test';
import { expect } from '@playwright/test';
import { BasePage } from './basePage';
import logger from '../utils/logger';

export interface CustomerInfo {
  firstName: string;
  lastName: string;
  zipCode: string;
}

export interface OrderSummary {
  subtotal: number;
  tax: number;
  total: number;
}

export class CheckoutPage extends BasePage {
  // Step One
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly zipCodeInput: Locator;
  readonly continueButton: Locator;
  readonly cancelButton: Locator;
  readonly stepOneErrorMessage: Locator;

  // Step Two
  readonly summarySubtotal: Locator;
  readonly summaryTax: Locator;
  readonly summaryTotal: Locator;
  readonly finishButton: Locator;
  readonly summaryItems: Locator;

  // Confirmation
  readonly confirmationHeader: Locator;
  readonly confirmationText: Locator;
  readonly backHomeButton: Locator;

  constructor(page: Page) {
    super(page);
    this.firstNameInput = page.locator('[data-test="firstName"]');
    this.lastNameInput = page.locator('[data-test="lastName"]');
    this.zipCodeInput = page.locator('[data-test="postalCode"]');
    this.continueButton = page.locator('[data-test="continue"]');
    this.cancelButton = page.locator('[data-test="cancel"]');
    this.stepOneErrorMessage = page.locator('[data-test="error"]');
    this.summarySubtotal = page.locator('[data-test="subtotal-label"]');
    this.summaryTax = page.locator('[data-test="tax-label"]');
    this.summaryTotal = page.locator('[data-test="total-label"]');
    this.finishButton = page.locator('[data-test="finish"]');
    this.summaryItems = page.locator('[data-test="cart-item"]');
    this.confirmationHeader = page.locator('[data-test="complete-header"]');
    this.confirmationText = page.locator('[data-test="complete-text"]');
    this.backHomeButton = page.locator('[data-test="back-to-products"]');
  }

  async assertOnCheckoutStepOne(): Promise<void> {
    await this.assertVisible(this.firstNameInput);
    await this.assertUrl(/checkout-step-one/);
    logger.info('Checkout Step One loaded and verified');
  }

  async fillCustomerInfo(info: CustomerInfo): Promise<this> {
    logger.info(`Filling customer info: ${info.firstName} ${info.lastName}, ZIP: ${info.zipCode}`);
    await this.fillInput(this.firstNameInput, info.firstName);
    await this.fillInput(this.lastNameInput, info.lastName);
    await this.fillInput(this.zipCodeInput, info.zipCode);
    return this;
  }

  async continueToStepTwo(): Promise<void> {
    await this.clickElement(this.continueButton);
  }

  async assertOnCheckoutStepTwo(): Promise<void> {
    await this.assertUrl(/checkout-step-two/);
    await this.assertVisible(this.summarySubtotal);
    logger.info('Checkout Step Two loaded and verified');
  }

  async getOrderSummary(): Promise<OrderSummary> {
    const subtotalText = await this.getText(this.summarySubtotal);
    const taxText = await this.getText(this.summaryTax);
    const totalText = await this.getText(this.summaryTotal);
    return {
      subtotal: parseFloat(subtotalText.replace(/[^0-9.]/g, '')),
      tax: parseFloat(taxText.replace(/[^0-9.]/g, '')),
      total: parseFloat(totalText.replace(/[^0-9.]/g, '')),
    };
  }

  async getSummaryItemCount(): Promise<number> {
    return this.summaryItems.count();
  }

  async finishOrder(): Promise<void> {
    logger.info('Submitting final order');
    await this.clickElement(this.finishButton);
  }

  async assertOrderSuccess(): Promise<void> {
    await this.assertUrl(/checkout-complete/);
    await this.assertVisible(this.confirmationHeader);
    await expect(this.confirmationHeader).toHaveText('Thank you for your order!');
    logger.info('Order completed successfully');
  }

  async assertCheckoutError(expectedMessage: string): Promise<void> {
    await this.assertVisible(this.stepOneErrorMessage);
    await this.assertText(this.stepOneErrorMessage, expectedMessage);
    logger.warn(`Checkout validation error verified: ${expectedMessage}`);
  }

  async cancelCheckout(): Promise<void> {
    logger.info('Cancelling checkout');
    await this.clickElement(this.cancelButton);
  }

  /** Convenience method: fill info → continue → verify step two → finish */
  async completeCheckoutFlow(info: CustomerInfo): Promise<void> {
    await this.assertOnCheckoutStepOne();
    await this.fillCustomerInfo(info);
    await this.continueToStepTwo();
    await this.assertOnCheckoutStepTwo();
    await this.finishOrder();
    await this.assertOrderSuccess();
  }
}
