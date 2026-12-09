export const sleep = (ms, { signal } = {}) =>
  new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Үйлдэл цуцлагдсан", "AbortError"));
      return;
    }
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(new DOMException("Үйлдэл цуцлагдсан", "AbortError"));
    }, { once: true });
  });

export function withTimeout(promiseOrFactory, ms, { signal } = {}) {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Үйлдэл цуцлагдсан", "AbortError"));
      return;
    }
    let settled = false;
    const finish = (fn, value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      signal?.removeEventListener("abort", onAbort);
      fn(value);
    };
    const onAbort = () => finish(reject, new DOMException("Үйлдэл цуцлагдсан", "AbortError"));
    const timer = setTimeout(() => finish(reject, new Error("TIMEOUT")), ms);
    signal?.addEventListener("abort", onAbort, { once: true });
    try {
      Promise.resolve(typeof promiseOrFactory === "function" ? promiseOrFactory() : promiseOrFactory)
        .then((value) => finish(resolve, value), (error) => finish(reject, error));
    } catch (error) {
      finish(reject, error);
    }
  });
}

export async function retry(task, { attempts = 3, delay = 100, shouldRetry = () => true } = {}) {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await task(attempt);
    } catch (error) {
      lastError = error;
      if (attempt === attempts || !shouldRetry(error, attempt)) throw error;
      await sleep(delay);
    }
  }
  throw lastError;
}
