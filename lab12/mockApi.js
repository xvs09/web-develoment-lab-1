// Жишиг сервер: бодит API-г орлуулсан mock функц.
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function mockApi(number, { signal } = {}) {
  const value = String(number);
  const delay = value === "999999" ? 1800 : 250 + (Number(value.slice(-1)) % 4) * 120;

  await new Promise((resolve, reject) => {
    const timer = setTimeout(resolve, delay);
    if (signal) {
      if (signal.aborted) {
        clearTimeout(timer);
        reject(new DOMException("Хүсэлт цуцлагдсан", "AbortError"));
        return;
      }
      signal.addEventListener("abort", () => {
        clearTimeout(timer);
        reject(new DOMException("Хүсэлт цуцлагдсан", "AbortError"));
      }, { once: true });
    }
  });

  if (value === "888888") throw new Error("Жишиг серверийн алдаа");
  if (value === "999999") return { valid: true, message: "Хүчинтэй сугалаа" };
  const valid = /^\d{6}$/.test(value) && Number(value) % 2 === 0;
  return {
    valid,
    message: valid ? "Сугалааны дугаар бүртгэлтэй байна." : "Сугалааны дугаар хожилгүй эсвэл бүртгэлгүй байна."
  };
}
