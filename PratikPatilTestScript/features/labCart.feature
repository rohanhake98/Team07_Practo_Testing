@TS_Lab_01 @FunctionalTesting
Feature: Lab Tests Guest Cart Management

  @FunctionalTesting_Positive @GuestCart
  Scenario: Add multiple lab tests, verify subtotal, and remove one test
    Given user is on Practo Lab Tests page for Pune
    And guest cart badge count is 0
    When user adds "Thyroid Profile", "Complete Blood Count", and "Lipid Profile" to cart
    Then cart badge count updates from 1 to 3
    And cart shows all 3 tests with catalog names and prices
    And cart total equals sum of test prices plus pickup charges
    When user removes "Thyroid Profile" from cart
    Then "Complete Blood Count" and "Lipid Profile" remain in cart with updated total

  @FunctionalTesting_Negative @GuestCart
  Scenario: Prevent duplicate test addition and block checkout on empty cart
    Given user is on Practo Lab Tests page for Pune
    When user adds test to guest cart:
      | testName        | expectedButton | emptyCartText |
      | Thyroid Profile | REMOVE         | 0 Tests       |
    Then add button changes to "REMOVE" with no duplicate charge
    When user removes all tests from guest cart
    Then cart displays empty count
    But checkout button remains disabled

  @FunctionalTesting_DataDriven @GuestCart
  Scenario Outline: Verify single test name and price in guest cart
    Given user is on Practo Lab Tests page for Pune
    When user adds lab test "<testKey>" to guest cart
    Then cart price and total match catalog for "<testKey>"
    And cart name matches catalog title for "<testKey>"

    Examples:
      | testKey              |
      | thyroid_profile      |
      | complete_blood_count |
      | lipid_profile        |
