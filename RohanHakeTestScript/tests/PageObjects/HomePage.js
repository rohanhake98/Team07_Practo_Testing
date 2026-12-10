const { BasePage } = require('../BaseLibrary/BasePage');

class HomePage extends BasePage {
  constructor(page) {
    super(page);
    this.practoUrl = 'https://www.practo.com/';
    this.findDoctorsCardImage = page.getByAltText('Find Doctors Near You');
    this.findDoctorsLink = page
      .getByRole('link', { name: 'Find Doctors', exact: true })
      .first();
    this.findDoctorsNavLink = page.locator('a[href*="/doctors"]').first();
  }
}

module.exports = { HomePage };
