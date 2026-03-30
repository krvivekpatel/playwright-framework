import { test, expect } from '../baseTest';

test.describe('@regression Checkout Flow', () => {
  test.beforeEach(async ({ loginPage, users }) => {
    await loginPage.navigate();
    await loginPage.login(users.standard);
    await loginPage.assertLoginSuccess();
  });

  test('should complete full checkout for a single product', async ({
    inventoryPage,
    cartPage,
    checkoutPage,
    testData,
  }) => {
    const product = testData.products[0];

    await inventoryPage.assertOnInventoryPage();
    await inventoryPage.addProductToCart(product.name);
    await inventoryPage.assertCartCount(1);
    await inventoryPage.goToCart();

    await cartPage.assertOnCartPage();
    await cartPage.assertItemInCart(product.name);
    await cartPage.proceedToCheckout();

    await checkoutPage.completeCheckoutFlow(testData.checkout);
  });

  test('should complete checkout with multiple products', async ({
    inventoryPage,
    cartPage,
    checkoutPage,
    testData,
  }) => {
    await inventoryPage.assertOnInventoryPage();

    for (const product of testData.products.slice(0, 2)) {
      await inventoryPage.addProductToCart(product.name);
    }
    await inventoryPage.assertCartCount(2);
    await inventoryPage.goToCart();

    await cartPage.assertOnCartPage();
    const cartItems = await cartPage.getCartItems();
    expect(cartItems).toHaveLength(2);

    await cartPage.proceedToCheckout();
    await checkoutPage.completeCheckoutFlow(testData.checkout);
  });

  test('should verify order summary totals are mathematically correct', async ({
    inventoryPage,
    cartPage,
    checkoutPage,
    testData,
  }) => {
    await inventoryPage.addProductToCart(testData.products[0].name);
    await inventoryPage.goToCart();
    await cartPage.proceedToCheckout();

    await checkoutPage.assertOnCheckoutStepOne();
    await checkoutPage.fillCustomerInfo(testData.checkout);
    await checkoutPage.continueToStepTwo();
    await checkoutPage.assertOnCheckoutStepTwo();

    const summary = await checkoutPage.getOrderSummary();
    expect(summary.total).toBeCloseTo(summary.subtotal + summary.tax, 2);
  });

  test('should show validation error when checkout fields are empty', async ({
    inventoryPage,
    cartPage,
    checkoutPage,
    testData,
  }) => {
    await inventoryPage.addProductToCart(testData.products[0].name);
    await inventoryPage.goToCart();
    await cartPage.proceedToCheckout();

    await checkoutPage.assertOnCheckoutStepOne();
    await checkoutPage.continueToStepTwo();
    await checkoutPage.assertCheckoutError('Error: First Name is required');
  });

  test('should remove item from cart before checkout', async ({
    inventoryPage,
    cartPage,
    testData,
  }) => {
    const product = testData.products[0];
    await inventoryPage.addProductToCart(product.name);
    await inventoryPage.goToCart();

    await cartPage.assertOnCartPage();
    await cartPage.assertItemInCart(product.name);
    await cartPage.removeItem(product.name);

    expect(await cartPage.getCartItemCount()).toBe(0);
  });

  test('should sort products by price low to high', async ({ inventoryPage }) => {
    await inventoryPage.assertOnInventoryPage();
    await inventoryPage.sortProducts('lohi');

    const prices = await inventoryPage.getProductPrices();
    const sorted = [...prices].sort((a, b) => a - b);
    expect(prices).toEqual(sorted);
  });

  test('should allow cancelling checkout and return to inventory', async ({
    inventoryPage,
    cartPage,
    checkoutPage,
    testData,
  }) => {
    await inventoryPage.addProductToCart(testData.products[0].name);
    await inventoryPage.goToCart();
    await cartPage.proceedToCheckout();

    await checkoutPage.assertOnCheckoutStepOne();
    await checkoutPage.cancelCheckout();
    await cartPage.assertOnCartPage();
  });
});
