import test from "node:test";
import assert from "node:assert/strict";
import { sleep, withTimeout, retry } from "../js/async-utils.js";
import { checkOne, mapLimit, checkMany } from "../js/checker.js";

// 1-р хэсэг: sleep, withTimeout, retry — 12 тест
test("01 sleep хугацааны дараа resolve хийнэ", async () => { const t = Date.now(); await sleep(15); assert.ok(Date.now() - t >= 10); });
test("02 sleep утга буцаахгүй", async () => { assert.equal(await sleep(1), undefined); });
test("03 sleep 0ms ажиллана", async () => { await sleep(0); assert.ok(true); });
test("04 sleep signal аль хэдийн цуцлагдсан бол AbortError", async () => { const c = new AbortController(); c.abort(); await assert.rejects(sleep(1, { signal: c.signal }), { name: "AbortError" }); });
test("05 withTimeout хурдан promise-г буцаана", async () => { assert.equal(await withTimeout(Promise.resolve(7), 100), 7); });
test("06 withTimeout удаан promise-г timeout болгоно", async () => { await assert.rejects(withTimeout(sleep(40), 5), /TIMEOUT/); });
test("07 withTimeout factory synchronous throw барина", async () => { await assert.rejects(withTimeout(() => { throw Error("boom"); }, 20), /boom/); });
test("08 withTimeout rejected promise-г дамжуулна", async () => { await assert.rejects(withTimeout(Promise.reject(Error("no")), 30), /no/); });
test("09 withTimeout signal цуцлалтыг танина", async () => { const c = new AbortController(); const p = withTimeout(sleep(100), 200, { signal: c.signal }); c.abort(); await assert.rejects(p, { name: "AbortError" }); });
test("10 retry эхний оролдлого амжилттай", async () => { assert.equal(await retry(async () => 4), 4); });
test("11 retry алдааны дараа дахин оролдоно", async () => { let n = 0; const v = await retry(async () => { if (++n < 2) throw Error("again"); return 9; }, { attempts: 3, delay: 1 }); assert.equal(v, 9); assert.equal(n, 2); });
test("12 retry оролдлого дуусвал сүүлийн алдааг шиднэ", async () => { await assert.rejects(retry(async () => { throw Error("last"); }, { attempts: 2, delay: 1 }), /last/); });

// 2-р хэсэг: checkOne — 12 тест
test("13 checkOne 6 оронтой дугаарыг API руу дамжуулна", async () => { let got; await checkOne("123456", { api: async n => { got = n; return { valid: true }; } }); assert.equal(got, "123456"); });
test("14 checkOne зөв хариуг ok болгоно", async () => { const r = await checkOne("123456", { api: async () => ({ valid: true, message: "yes" }) }); assert.equal(r.status, "ok"); assert.equal(r.valid, true); });
test("15 checkOne хүчингүй хожлын хариуг ok төлөвтэй false болгоно", async () => { const r = await checkOne("123457", { api: async () => ({ valid: false }) }); assert.equal(r.status, "ok"); assert.equal(r.valid, false); });
test("16 checkOne богино дугаарыг invalid болгоно", async () => { assert.equal((await checkOne("123", { api: async () => { throw Error("should not call"); } })).status, "invalid"); });
test("17 checkOne үсэгтэй дугаарыг invalid болгоно", async () => { assert.equal((await checkOne("12ab56")).status, "invalid"); });
test("18 checkOne хоосон утгыг invalid болгоно", async () => { assert.equal((await checkOne("")).status, "invalid"); });
test("19 checkOne зайг trim хийнэ", async () => { const r = await checkOne(" 123456 ", { api: async () => ({ valid: true }) }); assert.equal(r.number, "123456"); assert.equal(r.status, "ok"); });
test("20 checkOne timeout ангилна", async () => { const r = await checkOne("123456", { api: () => new Promise(() => {}), timeout: 5 }); assert.equal(r.status, "timeout"); });
test("21 checkOne AbortError ангилна", async () => { const c = new AbortController(); c.abort(); const r = await checkOne("123456", { api: async () => ({ valid: true }), signal: c.signal }); assert.equal(r.status, "aborted"); });
test("22 checkOne API алдааг error ангилна", async () => { const r = await checkOne("123456", { api: async () => { throw Error("server"); } }); assert.equal(r.status, "error"); });
test("23 checkOne алдаа шидэхгүй үр дүн буцаана", async () => { const r = await checkOne("123456", { api: async () => { throw Error("x"); } }); assert.equal(typeof r.status, "string"); });
test("24 checkOne timeout дээр дахин оролдохгүй", async () => { let n = 0; await checkOne("123456", { api: () => { n++; return new Promise(() => {}); }, timeout: 3, attempts: 3 }); assert.equal(n, 1); });

// 3-р хэсэг: mapLimit, checkMany — 16 тест
test("25 mapLimit үр дүнгийн дарааллыг хадгална", async () => { const r = await mapLimit([3,2,1], 2, async x => x*2); assert.deepEqual(r, [6,4,2]); });
test("26 mapLimit хоосон массив", async () => { assert.deepEqual(await mapLimit([], 2, async x => x), []); });
test("27 mapLimit limit=1 дарааллаар ажиллана", async () => { const order=[]; await mapLimit([1,2,3], 1, async x => { order.push(x); }); assert.deepEqual(order,[1,2,3]); });
test("28 mapLimit limit=3 зэрэгцээ дээд хязгаарыг барина", async () => { let active=0,max=0; await mapLimit([1,2,3,4,5,6],3,async x=>{active++;max=Math.max(max,active);await sleep(5);active--;return x;}); assert.equal(max,3); });
test("29 mapLimit бүх ажлыг гүйцээнэ", async () => { const r=await mapLimit([1,2,3,4],2,async x=>x); assert.equal(r.length,4); });
test("30 mapLimit mapper index дамжуулна", async () => { const r=await mapLimit(["a","b"],2,async (x,i)=>x+i); assert.deepEqual(r,["a0","b1"]); });
test("31 mapLimit limit=0 алдаа", async () => { await assert.rejects(mapLimit([1],0,async x=>x), RangeError); });
test("32 mapLimit сөрөг limit алдаа", async () => { await assert.rejects(mapLimit([1],-1,async x=>x), RangeError); });
test("33 mapLimit бутархай limit алдаа", async () => { await assert.rejects(mapLimit([1],1.5,async x=>x), RangeError); });
test("34 mapLimit нэг элемент", async () => { assert.deepEqual(await mapLimit([8],4,async x=>x+1),[9]); });
test("35 mapLimit limit нь item тооноос их байж болно", async () => { assert.deepEqual(await mapLimit([1,2],9,async x=>x),[1,2]); });
test("36 mapLimit mapper-ийн алдааг дамжуулна", async () => { await assert.rejects(mapLimit([1],1,async()=>{throw Error("map");}),/map/); });
test("37 checkMany массив бүрт үр дүн өгнө", async () => { const r=await checkMany(["123456","234567"],{api:async()=>({valid:true})}); assert.equal(r.length,2); });
test("38 checkMany анхны дарааллыг хадгална", async () => { const r=await checkMany(["123456","234567"],{limit:2,api:async n=>({valid:n==="123456"})}); assert.deepEqual(r.map(x=>x.number),["123456","234567"]); });
test("39 checkMany invalid дугаарыг үр дүнгээр буцаана", async () => { const r=await checkMany(["bad"],{api:async()=>({valid:true})}); assert.equal(r[0].status,"invalid"); });
test("40 checkMany limit-г дамжуулж хязгаарлана", async () => { let a=0,m=0; await checkMany(["123456","234567","345678","456789"],{limit:2,api:async()=>{a++;m=Math.max(m,a);await sleep(4);a--;return {valid:true};}}); assert.equal(m,2); });

// 4-р хэсэг: UI — 5 тест
class FakeElement {
  constructor() { this.disabled=false; this.value=""; this.textContent=""; this.className=""; this.children=[]; this.listeners={}; }
  addEventListener(type, fn) { this.listeners[type]=fn; }
  append(...nodes) { this.children.push(...nodes); }
  prepend(node) { this.children.unshift(node); }
  replaceChildren(...nodes) { this.children=[...nodes]; }
  set innerHTML(_) { throw Error("innerHTML ашиглаж болохгүй"); }
}
const elements = new Map();
globalThis.document = {
  querySelector(selector) { if (!elements.has(selector)) elements.set(selector,new FakeElement()); return elements.get(selector); },
  createElement() { return new FakeElement(); }
};
const app = await import("../js/app.js");
test("41 setBusy(true) товчнуудыг зөв идэвхжүүлнэ", () => { app.setBusy(true); assert.equal(elements.get("#submit-button").disabled,true); assert.equal(elements.get("#cancel-button").disabled,false); });
test("42 setBusy(false) input болон товчийг сэргээнэ", () => { app.setBusy(false); assert.equal(elements.get("#submit-button").disabled,false); assert.equal(elements.get("#lottery-number").disabled,false); });
test("43 showResult хэрэглэгчийн дугаарыг textContent-д онооно", () => { const r={number:"123456",status:"ok",message:"Амжилттай"}; app.showResult(r); const li=elements.get("#results").children[0]; assert.equal(li.children[0].textContent,"Дугаар: 123456"); });
test("44 onSubmit шалгалтын дараа busy төлөвийг буцаана", async () => { elements.get("#lottery-number").value="123456"; await app.onSubmit({preventDefault(){}}); assert.equal(elements.get("#submit-button").disabled,false); assert.equal(elements.get("#results").children.length,1); });
test("45 HTML-д цуцлах товч болон үр дүнгийн live region бий", async () => { const fs=await import("node:fs/promises"); const html=await fs.readFile(new URL("../index.html",import.meta.url),"utf8"); assert.match(html,/id="cancel-button"/); assert.match(html,/aria-live="polite"/); });
