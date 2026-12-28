// A client module: Escape closes the top bar's open menu and leaves the focus on its button. The theme closes a menu only
// on a press or focus outside it, so this sends it such a press.
if (typeof document !== 'undefined') {
  document.addEventListener('keydown', ({key}) => {
    const button = key === 'Escape' && document.querySelector<HTMLElement>('.navbar .dropdown--show > a');
    if (!button) return;
    button.focus();
    document.body.dispatchEvent(new MouseEvent('mousedown', {bubbles: true}));
  });
}
