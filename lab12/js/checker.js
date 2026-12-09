import { withTimeout, retry } from "./async-utils.js";
import { mockApi } from "../mockApi.js";

export async function checkOne(number, {
  api = mockApi,
  timeout = 1000,
  signal,
  attempts = 1
} = {}) {
  const value = String(number ?? "").trim();
  if (!/^\d{6}$/.test(value)) {
    return { number: value, status: "invalid", valid: false, message: "Дугаар 6 оронтой тоо байх ёстой." };
  }
  try {
    const response = await retry(
      () => withTimeout(() => api(value, { signal }), timeout, { signal }),
      { attempts, delay: 80, shouldRetry: (error) => error.message !== "TIMEOUT" && error.name !== "AbortError" }
    );
    return { number: value, status: "ok", valid: Boolean(response.valid), message: response.message ?? (response.valid ? "Хүчинтэй" : "Хүчингүй") };
  } catch (error) {
    if (error.name === "AbortError") return { number: value, status: "aborted", valid: false, message: "Шалгалтыг цуцалсан." };
    if (error.message === "TIMEOUT") return { number: value, status: "timeout", valid: false, message: "Хүсэлтийн хугацаа хэтэрлээ." };
    return { number: value, status: "error", valid: false, message: error.message || "Тодорхойгүй алдаа." };
  }
}

export async function mapLimit(items, limit, mapper) {
  if (!Number.isInteger(limit) || limit < 1) throw new RangeError("limit нь 1 буюу түүнээс их бүхэл тоо байна.");
  const results = new Array(items.length);
  let nextIndex = 0;
  async function worker() {
    while (true) {
      const index = nextIndex++;
      if (index >= items.length) return;
      results[index] = await mapper(items[index], index);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => worker()));
  return results;
}

export async function checkMany(numbers, { limit = 3, ...options } = {}) {
  return mapLimit(numbers, limit, (number) => checkOne(number, options));
}
