const copyButton = document.querySelector("[data-copy-citation]");
const citation = document.querySelector("#citation-text");
const copyLabel = document.querySelector("[data-copy-label]");
const copyStatus = document.querySelector("[data-copy-status]");

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textArea = document.createElement("textarea");
  textArea.value = text;
  textArea.setAttribute("readonly", "");
  textArea.style.position = "fixed";
  textArea.style.opacity = "0";
  document.body.appendChild(textArea);
  textArea.select();
  const copied = document.execCommand("copy");
  textArea.remove();

  if (!copied) {
    throw new Error("Copy command failed");
  }
}

if (copyButton && citation && copyLabel && copyStatus) {
  copyButton.addEventListener("click", async () => {
    try {
      await copyText(citation.textContent.trim());
      copyButton.classList.add("is-copied");
      copyLabel.textContent = "Copied";
      copyStatus.textContent = "BibTeX citation copied to clipboard.";

      window.setTimeout(() => {
        copyButton.classList.remove("is-copied");
        copyLabel.textContent = "Copy citation";
        copyStatus.textContent = "";
      }, 2200);
    } catch {
      copyStatus.textContent = "Copy failed. Select the BibTeX text manually.";
    }
  });
}
