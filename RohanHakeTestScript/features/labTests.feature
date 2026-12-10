@labTests
Feature: 04_lab - Practo Lab Tests

  @static @positive @live
  Scenario: TC_Lab_02 - Selecting Fever health concern opens its checkup page
    Given I open Lab Tests from the Practo homepage
    When I select the "Fever" health concern
    Then the checkup page URL should contain "fever-checkup"

  @positive @live
  Scenario: TC_Lab_03 - Book Now on popular package opens patient details boundary
    Given I open Lab Tests from the Practo homepage
    When I open the first popular package and click Book Now
    Then I should reach the patient details or login boundary

  @parameterized @live
  Scenario Outline: TC_Lab_03_01 - Load city lab catalog
    Given I am on the Practo Lab Tests page
    When I select lab city "<city>"
    Then the active lab catalog should load for "<city>"

    Examples:
      | city   |
      | Pune   |
      | Mumbai |
      | Delhi  |

  @datadriven @bdd @live
  Scenario: TC_Lab_03_04 - Data-driven supported cities load consistent catalogs
    Given I am on the Practo Lab Tests page
    When I verify lab catalogs for the following cities:
      | city      |
      | Bangalore |
      | Hyderabad |
      | Chennai   |
    Then all listed city catalogs should have loaded consistently

  @positive @live
  Scenario: TC_Lab_03_05 - Switch city with empty cart keeps cart empty
    Given I am on the Practo Lab Tests page
    When I select lab city "Pune"
    And I verify the guest cart is empty
    And I select lab city "Mumbai"
    Then the guest cart should remain empty

  @positive @live
  Scenario: TC_Lab_03_06 - Add diagnostic test to guest cart after switching city
    Given I am on the Practo Lab Tests page
    When I select lab city "Pune"
    And I select lab city "Delhi"
    And I add the first top diagnostic test to the guest cart
    Then the guest cart count should reflect the added test

  @negative @live
  Scenario: TC_Lab_03_09 - Reject unsupported city input XYZCity123
    Given I am on the Practo Lab Tests page
    When I enter unsupported lab city "XYZCity123"
    Then the active catalog should stay on a supported city
    But "XYZCity123" should not be selectable or active in the catalog

  @positive @live
  Scenario: TC_Lab_04_04 - Open concern package details and verify matching heading
    Given I am on the Practo Lab Tests page
    When I select the "Fever" health concern
    And I record and open the first concern package
    Then the package details heading should match the selected card

  @positive @live
  Scenario: TC_Lab_04_06 - Verify included tests, price, and return to concern listing
    Given I am on the Practo Lab Tests page
    When I select the "Diabetes" health concern
    And I record and open the first concern package
    Then the package price and included tests summary should be readable
    And navigating back should restore the concern package listing

  @negative @mock
  Scenario: TC_Lab_04_10 - Handle package details load failure and recover to catalog
    Given I am on the Practo Lab Tests page
    When a package details load request fails for "Fever"
    Then package load error feedback should be displayed
    But no booking control should appear and recovery to Lab Tests should work
