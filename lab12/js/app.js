import { checkMany } from "./checker.js";
import { mockApi } from "../mockApi.js";

const form = document.querySelector("#lottery-form");
const input = document.querySelector("#lottery-number");
const results = document.querySelector("#results");
const submitButton = document.querySelector("#submit-button");
const cancelButton = document.querySelector("#cancel-button");
const benchmarkButton = document.querySelector("#benchmark-button");
const status = document.querySelector("#status");
let activeController = null;

export function setBusy(busy) {
  submitButton.disabled = busy;
  cancelButton.disabled = !busy;
  input.disabled = busy;
  status.textContent = busy ? "Шалгаж байна..." : "Бэлэн";
}

export function showResult(result) {
  const item = document.createElement("li");
  item.className = `result result--${result.status}`;
  const heading = document.createElement("strong");
  heading.textContent = `Дугаар: ${result.number}`;
  const detail = document.createElement("span");
  detail.textContent = `${result.status.toUpperCase()} — ${result.message}`;
  item.append(heading, detail);
  results.prepend(item);
}

export async function onSubmit(event) {
  event?.preventDefault();
  const number = input.value.trim();
  results.replaceChildren();
  activeController = new AbortController();
  setBusy(true);
  try {
    const [result] = await checkMany([number], { limit: 1, api: mockApi, timeout: 1200, signal: activeController.signal });
    showResult(result);
  } finally {
    activeController = null;
    setBusy(false);
  }
}

form.addEventListener("submit", onSubmit);
cancelButton.addEventListener("click", () => activeController?.abort());

benchmarkButton.addEventListener("click", async () => {
  const numbers = ["123456", "234567", "345678", "456789", "567890"];
  benchmarkButton.disabled = true;
  const output = document.querySelector("#benchmark-results");
  output.replaceChildren();
  try {
    for (const limit of [1, 3, 5]) {
      const start = performance.now();
      const batch = await checkMany(numbers, { limit, api: mockApi, timeout: 2500 });
      const elapsed = Math.round(performance.now() - start);
      const row = document.createElement("li");
      row.textContent = `limit=${limit}: ${elapsed} мс (онолын ойролцоо: ${Math.ceil(5 / limit) * 250}–${Math.ceil(5 / limit) * 610} мс), ${batch.length} үр дүн`;
      output.append(row);
    }
  } finally {
    benchmarkButton.disabled = false;
  }
});
