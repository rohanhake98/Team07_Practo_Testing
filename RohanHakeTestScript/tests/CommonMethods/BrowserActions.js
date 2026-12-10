async function fillInput(inputLocator, textValue) {
  await inputLocator.fill('');
  await inputLocator.fill(textValue);
}

async function fillAndSelectFirst(inputLocator, suggestionLocator, textValue) {
  await fillInput(inputLocator, textValue);
  await suggestionLocator.first().click();
}

async function clickAndCaptureDialog(page, triggerLocator) {
  // Register the dialog listener before clicking so synchronous/async browser alerts are captured reliably.
  const dialogPromise = page
    .waitForEvent('dialog', { timeout: 3000 })
    .then(async (dialog) => {
      const message = dialog.message();
      await dialog.accept();
      return message;
    })
    .catch((error) => {
      // Absence of a native dialog is valid when the UI falls back to inline validation errors.
      if (error.name === 'TimeoutError') return null;
      throw error;
    });

  await triggerLocator.click();
  return dialogPromise;
}

module.exports = {
  fillInput,
  fillAndSelectFirst,
  clickAndCaptureDialog,
};
