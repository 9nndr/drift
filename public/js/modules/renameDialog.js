// renameDialog.js — small text-input dialog used to rename files in place
import { t } from "../i18n/index.js";

let overlay = null;
let titleEl = null;
let inputEl = null;
let saveBtn = null;
let cancelBtn = null;
let currentOnSave = null;

function ensureRefs() {
  if (overlay) return true;
  overlay = document.getElementById("renameOverlay");
  titleEl = document.getElementById("renameTitle");
  inputEl = document.getElementById("renameInput");
  saveBtn = document.getElementById("renameSaveBtn");
  cancelBtn = document.getElementById("renameCancelBtn");
  if (!overlay) return false;

  const close = () => {
    overlay.classList.add("hidden");
    overlay.style.display = "none";
    currentOnSave = null;
  };

  cancelBtn?.addEventListener("click", close);
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) close();
  });
  saveBtn?.addEventListener("click", () => {
    const value = (inputEl?.value || "").trim();
    if (!value) return;
    const cb = currentOnSave;
    close();
    if (cb) cb(value);
  });
  inputEl?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      saveBtn?.click();
    }
  });
  return true;
}

export function showRenameDialog({ title, initial = "", onSave }) {
  if (!ensureRefs()) return;
  if (titleEl) titleEl.textContent = title || t("gallery-rename-title") || "Rename";
  if (saveBtn) saveBtn.textContent = t("btn-save") || "Save";
  if (cancelBtn) cancelBtn.textContent = t("btn-cancel") || "Cancel";
  currentOnSave = onSave;
  overlay.classList.remove("hidden");
  overlay.style.display = "flex";
  if (inputEl) {
    inputEl.value = initial;
    setTimeout(() => {
      inputEl.focus();
      const dot = initial.lastIndexOf(".");
      if (dot > 0) inputEl.setSelectionRange(0, dot);
      else inputEl.select();
    }, 60);
  }
}
