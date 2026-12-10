const { test, expect } = require('@playwright/test');
const { LabCartActions } = require('../PageActions/LabCartActions.spec');
const labCartDataset = require('../Test-Data/labCartTests.json');

test.describe('TS_Lab_01 - Lab Tests Guest Cart Management (Passing Cases)', () => {
  let labCartActions;

  test.beforeEach(async ({ page }) => {
    labCartActions = new LabCartActions(page);
    await labCartActions.openLabTestsPage(labCartDataset.labTestsUrl);
  });

  test('TC_Lab_01_01_02_03: Verify single-test cart name and price integrity from JSON dataset', async () => {
    for (const staticTest of labCartDataset.staticTests) {
      const catalogCard = await labCartActions.addTopBookedTest(staticTest.catalogTitle);
      const cartSnapshot = await labCartActions.getCartSnapshot();

      expect(cartSnapshot.cartTests).toHaveLength(1);
      const cartTest = cartSnapshot.cartTests[0];
      expect(cartTest.title.toLowerCase()).toBe(catalogCard.title.toLowerCase());
      expect(cartTest.price).toBe(catalogCard.price);
      expect(cartSnapshot.total).toBe(cartTest.price + cartSnapshot.pickupCharges);

      await labCartActions.removeAllCartItems();
    }
  });

  test('TC_Lab_01_04_05: Add multiple distinct tests and verify cart count progresses 0 to 3', async () => {
    expect(await labCartActions.getGlobalCartBadgeCount()).toBe(0);

    for (let index = 0; index < labCartDataset.staticTests.length; index += 1) {
      const staticTest = labCartDataset.staticTests[index];
      await labCartActions.addTopBookedTest(staticTest.catalogTitle);

      const badgeCount = await labCartActions.getGlobalCartBadgeCount();
      expect(badgeCount).toBe(index + 1);
    }

    const cartSnapshot = await labCartActions.getCartSnapshot();
    const cartTitles = cartSnapshot.cartTests.map((cartTest) => cartTest.title);
    expect(cartTitles).toEqual(
      expect.arrayContaining(labCartDataset.staticTests.map((entry) => entry.catalogTitle))
    );
  });

  test('TC_Lab_01_06: Verify guest cart subtotal matches sum of added test prices plus pickup charges', async () => {
    for (const staticTest of labCartDataset.staticTests) {
      await labCartActions.addTopBookedTest(staticTest.catalogTitle);
    }

    const cartSnapshot = await labCartActions.getCartSnapshot();
    const testsSubtotal = cartSnapshot.cartTests.reduce((sum, cartTest) => sum + cartTest.price, 0);
    expect(cartSnapshot.total).toBe(testsSubtotal + cartSnapshot.pickupCharges);
  });

  test('TC_Lab_01_07: Remove one item from multi-item cart and verify remaining tests and updated total', async () => {
    for (const staticTest of labCartDataset.staticTests) {
      await labCartActions.addTopBookedTest(staticTest.catalogTitle);
    }

    const testToRemove = labCartDataset.staticTests[0].catalogTitle;
    await labCartActions.removeCartItemByTitle(testToRemove);

    const updatedCartSnapshot = await labCartActions.getCartSnapshot();
    const remainingTitles = updatedCartSnapshot.cartTests.map((cartTest) => cartTest.title);
    expect(remainingTitles).not.toContain(testToRemove);
    expect(remainingTitles).toEqual(
      expect.arrayContaining(labCartDataset.staticTests.slice(1).map((entry) => entry.catalogTitle))
    );

    const remainingSubtotal = updatedCartSnapshot.cartTests.reduce((sum, cartTest) => sum + cartTest.price, 0);
    expect(updatedCartSnapshot.total).toBe(remainingSubtotal + updatedCartSnapshot.pickupCharges);
  });

  test('TC_Lab_01_09: Prevent duplicate test addition by flipping ADD TO CART to REMOVE', async () => {
    const targetTest = labCartDataset.staticTests[0].catalogTitle;
    const catalogCard = await labCartActions.addTopBookedTest(targetTest);
    const cardStateAfterAdd = await labCartActions.getTopBookedCardDetails(targetTest);
    const cartSnapshot = await labCartActions.getCartSnapshot();

    expect(cardStateAfterAdd.actionLabel.toUpperCase()).toBe('REMOVE');
    expect(cartSnapshot.cartTests).toHaveLength(1);
    expect(cartSnapshot.total).toBe(catalogCard.price + cartSnapshot.pickupCharges);
  });

  test('TC_Lab_01_10: Prevent checkout when guest cart is empty after removing all items', async () => {
    const targetTest = labCartDataset.staticTests[0].catalogTitle;
    await labCartActions.addTopBookedTest(targetTest);
    await labCartActions.removeAllCartItems();

    const emptyCartSnapshot = await labCartActions.getCartSnapshot();
    expect(emptyCartSnapshot.cartTests).toHaveLength(0);
    expect(emptyCartSnapshot.headerCountText).toBe('0 Tests');
    expect(emptyCartSnapshot.isCheckoutDisabled).toBe(true);
    expect(emptyCartSnapshot.isCheckoutEnabled).toBe(false);
  });
});
