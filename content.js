(function () {
  "use strict";

  const BTN_ID = "udt-copy-btn";

  function getTranscriptText() {
    const panel = document.querySelector('[data-purpose="transcript-panel"]');
    if (!panel) return null;
    const cues = panel.querySelectorAll('[data-purpose="cue-text"]');
    if (!cues.length) return null;
    return Array.from(cues)
      .map((el) => el.innerText.trim())
      .filter(Boolean)
      .join("\n");
  }

  function injectCopyButton() {
    if (document.getElementById(BTN_ID)) return;

    const navButtons = document.querySelector(
      '[data-purpose="tab-nav-buttons"]',
    );
    if (!navButtons) return;

    // only inject if transcript panel exists
    if (!document.querySelector('[data-purpose="transcript-panel"]')) return;

    const btn = document.createElement("button");
    btn.id = BTN_ID;
    btn.type = "button";
    btn.textContent = "Copy Transcript";
    btn.setAttribute("aria-label", "Copy full transcript to clipboard");

    btn.addEventListener("click", () => {
      const text = getTranscriptText();
      if (!text) {
        btn.textContent = "Nothing to copy";
        setTimeout(() => {
          btn.textContent = "Copy Transcript";
        }, 2000);
        return;
      }
      navigator.clipboard
        .writeText(text)
        .then(() => {
          btn.textContent = "Copied!";
          btn.classList.add("udt-copied");
          setTimeout(() => {
            btn.textContent = "Copy Transcript";
            btn.classList.remove("udt-copied");
          }, 2000);
        })
        .catch((err) => {
          console.error("[UDT] Clipboard write failed:", err);
          btn.textContent = "Failed!";
          setTimeout(() => {
            btn.textContent = "Copy Transcript";
          }, 2000);
        });
    });

    navButtons.appendChild(btn);
  }

  // Watch for the transcript panel to appear (Udemy is a SPA)
  function observeForTranscript() {
    const observer = new MutationObserver(() => {
      if (document.querySelector('[data-purpose="transcript-panel"]')) {
        injectCopyButton();
        // Don't disconnect — re-inject after SPA navigation removes the button
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
    return observer;
  }

  // When the lecture changes, the transcript panel is replaced and our button is gone.
  let lastUrl = location.href;
  function watchUrlChanges() {
    setInterval(() => {
      if (location.href !== lastUrl) {
        lastUrl = location.href;
        // Give Udemy a moment to render the new lecture's transcript panel
        setTimeout(injectCopyButton, 1500);
      }
    }, 500);
  }

  // Kick off
  if (document.querySelector('[data-purpose="transcript-panel"]')) {
    injectCopyButton();
  }
  observeForTranscript();
  watchUrlChanges();
})();
