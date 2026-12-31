// Closing the search or a menu removes the focused link. When the address does
// not change page, nothing else moves focus, so it is put on the content here.
export function focusContent() {
  document.querySelector('main')?.focus({ preventScroll: true })
}
