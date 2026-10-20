/** Insert text at the textarea's cursor (or append), then put the cursor after it */
export function insertAtCursor(textarea, currentValue, text) {
  if (!textarea) return { value: currentValue + text, restoreCursor: () => {} };
  const start = textarea.selectionStart ?? currentValue.length;
  const end = textarea.selectionEnd ?? currentValue.length;
  return {
    value: currentValue.slice(0, start) + text + currentValue.slice(end),
    restoreCursor: () => {
      textarea.focus();
      textarea.selectionStart = textarea.selectionEnd = start + text.length;
    },
  };
}
