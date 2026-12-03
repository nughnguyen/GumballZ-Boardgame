// 📅 Đề hôm nay Đoán Dragon Ball: mỗi chế độ một đề/ngày theo giờ VN, cả web chung đề. Hôm nay chỉ ra nhân vật bậc 1 (nổi tiếng nhất).
// Unlimited / phòng vẫn ngẫu nhiên cả kho. Danh sách = mọi nhân vật bậc 1 xáo cố định một lần (trước ngày ra mắt 03/12/2026).
// ⚠️ Chỉ NỐI THÊM vào cuối, KHÔNG xáo lại / xoá giữa chừng – xáo là đề các ngày cũ đổi. Lưu bằng tên (dữ liệu sinh lại vẫn khớp).
// Người chưa có ảnh tách nền (🌑) / bộ emoji (😀) / ảnh (⏱️) thì dayAns nhảy qua – bổ sung dữ liệu sau chỉ đổi đề đúng những ngày rơi vào người đó.
import { CH, SH, PIC, EMO, SPD_N } from './engine.js?v=1';
export const START = '2026-12-03';
export const ORDER_CL = ["Android 17","Yajirobe","Nappa","Android 16","Mercenary Tao","Vegito","Android 18","Cell","Tien Shinhan","Cell Jr.","Raditz","Baby","Broly (DBS)","Goku Black","Emperor Pilaf","Uub","Piccolo","Pan","Future Zamasu","Krillin","Gohan","Old Kai","Goku","Dabura","King Piccolo","Future Mai","Cabba","Janemba","Syn Shenron","Whis","Beerus","Shenron","Future Gohan","Ox-King","Mr. Satan","Chi-Chi","Chiaotzu","Videl","Turles","Kid Buu","Oolong","Cooler","Future Trunks","Future Android 17","Yamcha","Bulma","General Blue","Mr. Popo","Dr. Gero","Shin","Dende","Hit","Gogeta","Future Android 18","Kami","King Kai","Trunks","Bardock","Kale","Broly","Meta-Cooler","Mai","Bulla","Zarbon","Puar","Jiren","Launch","Vegeta","Super 17","Majin Buu","Zeno","Master Roshi","Captain Ginyu","Fused Zamasu","Frieza","Gotenks","Jaco","Goten"];
export const ORDER_SH = ["Super 17","Uub","Vegeta","Frieza","Raditz","Cooler","Whis","Hit","Old Kai","Krillin","General Blue","Zarbon","Cell","Meta-Cooler","Fused Zamasu","Android 18","Ox-King","King Kai","Android 17","Dr. Gero","Bardock","Dende","Zeno","Puar","Bulma","Mai","Goten","Future Zamasu","Mercenary Tao","Pan","Master Roshi","Android 16","Shin","Mr. Satan","Janemba","Piccolo","Trunks","Yajirobe","Gohan","Kami","Shenron","Future Mai","Jaco","Future Gohan","Future Android 17","Captain Ginyu","Turles","Videl","Future Trunks","Emperor Pilaf","Tien Shinhan","Future Android 18","Goku Black","King Piccolo","Baby","Gotenks","Launch","Dabura","Majin Buu","Cabba","Goku","Jiren","Mr. Popo","Cell Jr.","Bulla","Broly","Beerus","Gogeta","Chi-Chi","Broly (DBS)","Kale","Syn Shenron","Chiaotzu","Oolong","Yamcha","Nappa","Kid Buu","Vegito"];
export const ORDER_EMO = ["Mai","Future Zamasu","Syn Shenron","Goten","Kami","Gohan","Future Android 17","Dabura","Mercenary Tao","Old Kai","Emperor Pilaf","Jiren","Dende","Shenron","Launch","Vegito","Yamcha","Hit","Mr. Satan","Pan","Captain Ginyu","Zarbon","Android 16","Future Gohan","Turles","Whis","King Kai","Yajirobe","Mr. Popo","Piccolo","Master Roshi","Majin Buu","Krillin","Cabba","Cell Jr.","General Blue","Goku","Goku Black","Uub","Beerus","Puar","Chi-Chi","Chiaotzu","Tien Shinhan","Future Mai","Shin","Kid Buu","Raditz","Kale","Android 17","Ox-King","Jaco","Bulma","Trunks","Fused Zamasu","Dr. Gero","Future Android 18","Cell","Cooler","Android 18","Bulla","Janemba","Videl","Future Trunks","Nappa","King Piccolo","Gogeta","Broly","Baby","Meta-Cooler","Super 17","Gotenks","Zeno","Vegeta","Bardock","Broly (DBS)","Frieza","Oolong"];
export const ORDER_SPD = ["Mercenary Tao","Jaco","Ox-King","Oolong","Android 18","Chiaotzu","Captain Ginyu","Fused Zamasu","Hit","Bulma","Beerus","Gohan","Broly (DBS)","Super 17","King Piccolo","Future Android 17","Pan","Android 17","Mr. Popo","Vegito","Syn Shenron","Gogeta","Chi-Chi","Cooler","Jiren","Janemba","Yajirobe","Future Android 18","Cell","Bulla","Goku Black","King Kai","Piccolo","Nappa","Dr. Gero","Frieza","Krillin","Old Kai","Dabura","Puar","Tien Shinhan","Master Roshi","Mr. Satan","Yamcha","Kid Buu","Trunks","Cabba","Videl","Broly","Future Zamasu","Zarbon","Shenron","Meta-Cooler","Future Mai","Shin","Uub","Future Trunks","Android 16","Goten","Kami","General Blue","Majin Buu","Turles","Bardock","Dende","Raditz","Zeno","Emperor Pilaf","Cell Jr.","Goku","Future Gohan","Gotenks","Baby","Kale","Whis","Mai","Vegeta","Launch"];

// ---- ngày → đáp án (thuần, dùng chung cho trình duyệt + test) ----
/* day = 'YYYY-MM-DD' (giờ VN, như vnDay()) hoặc số ngày tính từ START (0 = ngày ra mắt) */
export const dayIdx = day => typeof day === 'number' ? Math.floor(day) : Math.round((Date.parse(day) - Date.parse(START)) / 864e5);
const LISTS = { cl: ORDER_CL, sh: ORDER_SH, emo: ORDER_EMO, spd: ORDER_SPD };
let BY = null;
const byName = () => BY || (BY = new Map(CH.map((c, i) => [c[0], i])));
/* tên → chỉ số nếu nhân vật đó dùng được cho chế độ (🌑 cần ảnh tách nền, 😀 bộ emoji, ⏱️ ảnh nào đó) */
const okFor = (mode, n) => { const i = byName().get(n); if (i == null) return undefined; return mode === 'sh' ? (SH[i] ? i : undefined) : mode === 'emo' ? (EMO[i] ? i : undefined) : mode === 'spd' ? (SH[i] || PIC[i] ? i : undefined) : i; };
/* đáp án của ngày (chỉ số CH), không có đề → -1. Mục không dùng được thì nhảy cách quãng (bước nguyên tố không chia hết độ dài) – đề các ngày khác không đổi */
export function dayAns(mode, day) {
  if (mode === 'spd') { const l = daySpd(day); return l.length ? l[0] : -1; } /* ⏱️ có đề = có đủ 10 người */
  const L = LISTS[mode]; if (!L || !L.length) return -1;
  const d = dayIdx(day), n = L.length, b = ((d % n) + n) % n, S = [37, 41, 43, 47, 53].find(p => n % p) || 1;
  for (let k = 0; k < n; k++) { const a = okFor(mode, L[(b + k * S) % n]); if (a != null) return a; }
  return -1;
}
/* ⏱️ 10 nhân vật của ngày: bốc theo hạt giống của ngày trong ORDER_SPD (bỏ người thiếu ảnh / trùng); chưa đủ 10 người có ảnh → [] (chế độ "sắp có") */
export function daySpd(day) {
  const L = ORDER_SPD, d = dayIdx(day); let x = 20261206 + d * 7919;
  const rnd = () => { x |= 0; x = x + 0x6D2B79F5 | 0; let t = Math.imul(x ^ x >>> 15, 1 | x); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const ok = L.map(n => okFor('spd', n)).filter(i => i != null); if (ok.length < SPD_N) return [];
  const out = [];
  for (let k = 0; out.length < SPD_N && k < 2000; k++) { const a = okFor('spd', L[Math.floor(rnd() * L.length)]); if (a != null && !out.includes(a)) out.push(a); }
  return out.length === SPD_N ? out : [];
}
