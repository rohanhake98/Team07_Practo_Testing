Feature: TS_Lab_01 Lab Tests Guest Cart Management
  Verify adding, pricing/totals, duplicate prevention, and removal for passing TS_Lab_01 cases in the Practo guest cart.

  Scenario: Add multiple distinct static tests, verify count and subtotal, and remove one item
    Given the user is on the Practo Lab Tests page for Pune
    And the guest cart initially has count 0
    When the user adds the static tests "Thyroid Profile", "Complete Blood Count", and "Lipid Profile" verifying cart count progresses to 3
    Then the guest cart should list all 3 added tests with names and prices matching the catalog
    And the guest cart subtotal should equal the sum of test prices plus pickup charges
    When the user removes "Thyroid Profile" from the guest cart
    Then "Complete Blood Count" and "Lipid Profile" should remain in the guest cart with an updated total

  Scenario: Prevent duplicate test addition and block checkout when guest cart is empty
    Given the user is on the Practo Lab Tests page for Pune
    When the user runs negative guest cart validations for:
      | testName        | expectedButtonAfterAdd | expectedEmptyCartText |
      | Thyroid Profile | REMOVE                 | 0 Tests               |
    Then duplicate test addition is prevented with no duplicate charge
    And removing all items displays an empty cart with checkout unavailable

  Scenario Outline: Verify single-test cart identity and pricing from JSON dataset
    Given the user is on the Practo Lab Tests page for Pune
    When the user adds "<testKey>" from the JSON dataset to the guest cart
    Then the guest cart item price and total should match the catalog pricing for "<testKey>"
    And the guest cart item name should match the catalog test title for "<testKey>"

    Examples:
      | testKey              |
      | thyroid_profile      |
      | complete_blood_count |
      | lipid_profile        |
