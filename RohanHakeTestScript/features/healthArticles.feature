@healthArticles
Feature: TS_Articles_03 - Practo Health Articles

  @smoke @live
  Scenario: TC_Articles_02 - Open an article from Practo homepage Health Articles section
    Given I open the Practo homepage and navigate to Health Articles
    When I record and open the first feed article
    Then the opened article heading should match the recorded card title

  @positive @live
  Scenario: TC_Articles_03_01 - Open first public article from Health Feed
    Given I am on the Practo Health Feed page
    When I record and open the first feed article
    Then the opened article heading should match the recorded card title

  @positive @live
  Scenario: TC_Articles_03_02 - Return to feed and open an article from another topic
    Given I am on the Practo Health Feed page
    When I open the first feed article and return to the feed
    And I open a different topic article from the feed
    Then the second article heading should differ from the first and match its card

  @positive @live
  Scenario: TC_Articles_03_03 - Compare card title and normalized full article heading
    Given I am on the Practo Health Feed page
    When I record and open the first feed article
    Then the opened article heading should match the recorded card title

  @positive @live
  Scenario: TC_Articles_03_04 - Verify opened article contains readable non-empty body
    Given I am on the Practo Health Feed page
    When I record and open the first feed article
    Then the article should display a heading and readable non-empty paragraphs

  @live
  Scenario: TC_Articles_03_05 - Return to public article list via browser Back
    Given I am on the Practo Health Feed page
    When I record and open the first feed article
    And I navigate back to the Health Feed
    Then the public article list should be accessible again

  @live
  Scenario: TC_Articles_03_06 - Verify displayed author consistency between card and article
    Given I am on the Practo Health Feed page
    When I record and open the first feed article
    Then the article author should match the captured card author if available

  @live
  Scenario: TC_Articles_03_07 - Verify related article navigation
    Given I am on the Practo Health Feed page
    When I record and open the first feed article
    Then clicking a displayed related article should open the matching article

  @live @mobile
  Scenario: TC_Articles_03_08 - Verify article readability on 390x844 mobile viewport
    Given I am on the Practo Health Feed page
    When I record and open the first feed article
    Then the article should remain readable on a 390x844 mobile viewport without horizontal overflow

  @negative @mock
  Scenario: TC_Articles_03_09 - Handle missing article destination in fixture
    When I open a missing fixture article returning 404
    Then unavailable article feedback should be displayed
    But no unrelated article heading should be presented

  @negative @mock
  Scenario: TC_Articles_03_10 - Handle article body loading failure and recovery
    Given I am on the Practo Health Feed page
    When an article body load request fails
    Then article load failure feedback should be displayed
    But no false article heading should appear and returning to the feed should succeed
