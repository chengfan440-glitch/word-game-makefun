// Keyboard and mouse input: typing goes to the word box, Enter submits,
// Escape opens or closes the how-to panel, and buttons do the rest.
export function createInput(ui, handlers) {
  function submit() {
    const value = ui.wordInput.value;
    if (!value.trim()) return;
    handlers.onSubmit(value);
    ui.wordInput.value = '';
    ui.wordInput.focus();
  }

  ui.wordForm.addEventListener('submit', (event) => {
    event.preventDefault();
    submit();
  });
  ui.hintBtn.addEventListener('click', () => handlers.onHint());
  ui.skipBtn.addEventListener('click', () => handlers.onSkip());
  ui.howtoBtn.addEventListener('click', () => {
    ui.howto.classList.toggle('hidden');
    ui.wordInput.focus();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      ui.howto.classList.toggle('hidden');
      return;
    }
    // Typing a letter while playing jumps straight into the word box.
    if (/^[a-zA-Z]$/.test(event.key) && document.activeElement !== ui.wordInput
      && !ui.screens.play.classList.contains('hidden')) {
      ui.wordInput.focus();
    }
  });

  return { submit, focusInput: () => ui.wordInput.focus() };
}
