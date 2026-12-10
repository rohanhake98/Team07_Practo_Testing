Feature: Find Doctors on Practo

  @static @positive
  Scenario: TC_FindDoc_03 - Static search for Dentist in Pune
    Given I am on the Practo Find Doctors page
    When I select location as "Pune"
    And I search for specialization "Dentist"
    Then I should see dentist results for Pune
    And each doctor card shows name, specialization, experience, location and fee

  @parameterized
  Scenario Outline: TC_DS01_02 - Doctor search with multiple location and specialization combinations
    Given I am on the Practo Find Doctors page
    When I select location as "<location>"
    And I search for specialization "<specialization>"
    Then I should see results header containing "<location>" and "<specialization>"
    And at least one doctor card is displayed

    Examples:
      | location  | specialization |
      | Mumbai    | Cardiologist   |
      | Pune      | Dentist        |
      | Bangalore | Dermatologist  |
      | Delhi     | Pediatrician   |
      | Hyderabad | Neurologist    |

  @positive
  Scenario: TC_DoctorSearch_01_01 - Positive search for Dentist in Pune returns relevant results
    Given I am on the Practo Find Doctors page as a guest
    When I clear the location and enter "Pune"
    And I select "Pune" from the location suggestions
    And I enter "Dentist" in the specialization field
    And I select "Dentist" from the specialization suggestions
    Then the results header should show "Dentists available in Pune"
    And at least one doctor card should have specialization "Dentist" and location "Pune"

  @negative
  Scenario: TC_DoctorSearch_01_04 - Invalid city spelling Bengaluru does not suggest Bangalore
    Given I am on the Practo Find Doctors page as a guest
    When I enter invalid location "Bengaluru"
    Then the application should show no valid city match for "Bengaluru"
    But the location suggestions should NOT contain "Bangalore"

  @negative
  Scenario: TC_DoctorSearch_01_05 - Search with empty specialization
    Given I am on the Practo Find Doctors page as a guest
    When I select location as "Pune"
    And I leave the specialization field empty
    And I click the Search button
    Then an error message or validation alert should be displayed
    But the browser should not navigate to search results

  @bdd @datatable
  Scenario: TC_FindDoc_02 - Doctor search using datasets via Cucumber DataTable
    Given I am on the Practo Find Doctors page
    When I perform doctor searches with the following datasets:
      | location  | specialization |
      | Hyderabad | Neurologist    |
      | Chennai   | Dentist        |
      | Mumbai    | Cardiologist   |
    Then each search should return relevant doctor results for its location and specialization
