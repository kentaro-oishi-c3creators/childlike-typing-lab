export function bindTyping(input, onKey) {
  input.onpaste = input.ondrop = (e) => e.preventDefault();
  input.onkeydown = (e) => {
    if (e.isComposing || e.keyCode === 229 || e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.key.length === 1) {
      e.preventDefault();
      if (e.isTrusted && !e.repeat) onKey(e.key);
    }
  };
  input.onbeforeinput = (e) => {
    e.preventDefault();
    if (
      e.isTrusted &&
      !e.isComposing &&
      e.inputType === "insertText" &&
      /^[ -~]$/.test(e.data ?? "")
    )
      onKey(e.data);
  };
  input.oninput = () => {
    input.value = "";
  };
}
