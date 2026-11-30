/* =========================================================
   CHIA QUÀ – dùng chung cho website (chế độ demo) và Google Apps Script (Code.gs).
   Không phụ thuộc trình duyệt: sửa ở đây thì chép y nguyên sang apps-script/Code.gs.

   Luật chia quà:
   1. Hạng theo số bạn bè người chơi tự khai: >2.000 = cao, 501–2.000 = vừa, 0–500 = thấp.
   2. Mỗi sản phẩm có số quà theo từng ngày (bảng "Phân bổ quà"). Quà ngày trước chưa phát
      hết được cộng dồn sang ngày sau (rollover).
   3. Trong hạng của mình: bốc ngẫu nhiên, sản phẩm còn nhiều quà thì dễ ra hơn.
   4. Hạng của mình hết quà → nhận sản phẩm có giá trị thấp hơn liền kề (đi xuống dần).
   5. Không còn sản phẩm nào còn quà (hết quota ngày, hoặc đã đủ 150 quà) → nhận
      DDJR007CW00 hoặc PSQH001WY01 (đánh dấu "ngoài kế hoạch" để BTC biết).
   6. Trả lời sai → lượt sau không lặp lại hoạt động đã gặp (nếu còn hoạt động khác).
   ========================================================= */

var TIER_RANK = { thap: 0, vua: 1, cao: 2 };
var TIER_LABEL = { cao: 'Hạng cao (>2.000 bạn bè)', vua: 'Hạng vừa (501–2.000)', thap: 'Hạng thấp (0–500)' };

function tierOf(friends, tiers) {
  var n = Number(String(friends).replace(/[^\d]/g, '')) || 0;
  if (n >= tiers.cao) return 'cao';
  if (n >= tiers.vua) return 'vua';
  return 'thap';
}

/** Ngày thứ mấy của chương trình (0 = ngày đầu). Trước ngày bắt đầu tính là 0, sau ngày cuối tính là ngày cuối. */
function planDayIndex(startDate, todayStr, days) {
  var ms = Date.parse(todayStr + 'T00:00:00Z') - Date.parse(startDate + 'T00:00:00Z');
  var i = Math.floor(ms / 86400000);
  return Math.max(0, Math.min(days - 1, i));
}

/** Số quà còn phát được lúc này cho từng sản phẩm.
 *  daily: {code: [số quà mỗi ngày]}; used: {code: đã trúng (không tính "Không đủ điều kiện")};
 *  usedToday: {code: đã trúng hôm nay}; holds: {code: đang giữ chỗ cho người đang chơi}. */
function computeAvail(daily, dayIdx, rollover, used, usedToday, holds) {
  var avail = {};
  Object.keys(daily).forEach(function (code) {
    var arr = daily[code] || [];
    var total = arr.reduce(function (a, b) { return a + (Number(b) || 0); }, 0);
    var u = used[code] || 0, h = holds[code] || 0;
    var left;
    if (rollover) {
      var cum = 0;
      for (var i = 0; i <= dayIdx; i++) cum += Number(arr[i]) || 0;
      left = cum - u - h;
    } else {
      left = (Number(arr[dayIdx]) || 0) - (usedToday[code] || 0) - h;
    }
    left = Math.min(left, total - u - h); // không vượt tổng số quà
    avail[code] = Math.max(0, left);
  });
  return avail;
}

/** Chọn sản phẩm (= hoạt động) cho lượt chơi.
 *  opts: { products, tier, avail, seen: [code đã gặp], prev: code lượt trước, fallback: [code], rand }
 *  Trả về { code, reason: 'tier' | 'lower' | 'fallback', overflow: true nếu phát vượt kế hoạch } */
function chooseGift(opts) {
  var products = opts.products, tier = opts.tier, avail = opts.avail;
  var seen = opts.seen || [], prev = opts.prev || null, fallback = opts.fallback;
  var rand = opts.rand || Math.random;
  var rank = TIER_RANK[tier];
  var byValue = products.slice().sort(function (a, b) { return b.value - a.value; });
  var ownValues = products.filter(function (p) { return p.tier === tier; }).map(function (p) { return p.value; });
  var minOwn = Math.min.apply(null, ownValues);

  function tryPick(exclude) {
    var ok = function (p) { return (avail[p.code] || 0) > 0 && exclude.indexOf(p.code) < 0; };
    var own = byValue.filter(function (p) { return p.tier === tier && ok(p); });
    if (own.length) {
      var sum = own.reduce(function (a, p) { return a + avail[p.code]; }, 0);
      var r = rand() * sum;
      for (var i = 0; i < own.length; i++) { r -= avail[own[i].code]; if (r < 0) return { code: own[i].code, reason: 'tier', overflow: false }; }
      return { code: own[own.length - 1].code, reason: 'tier', overflow: false };
    }
    var lower = byValue.filter(function (p) { return p.value < minOwn && TIER_RANK[p.tier] <= rank && ok(p); });
    if (lower.length) return { code: lower[0].code, reason: 'lower', overflow: false };
    return null;
  }

  var pick = tryPick(seen) || tryPick(prev ? [prev] : []);
  if (pick) return pick;

  var cands = fallback.filter(function (c) { return c !== prev; });
  if (!cands.length) cands = fallback.slice();
  var fresh = cands.filter(function (c) { return seen.indexOf(c) < 0; });
  if (fresh.length) cands = fresh;
  var withStock = cands.filter(function (c) { return (avail[c] || 0) > 0; });
  if (withStock.length) cands = withStock;
  var code = cands[Math.floor(rand() * cands.length)];
  return { code: code, reason: 'fallback', overflow: !((avail[code] || 0) > 0) };
}

/** Chuẩn hoá link Facebook / Instagram / TikTok để so trùng:
 *  bỏ http(s), www., m., dấu / cuối, tham số theo dõi; giữ ?id= của facebook.com/profile.php. */
function normalizeSocial(url) {
  var s = String(url || '').trim().toLowerCase();
  s = s.replace(/^https?:\/\//, '').replace(/^(www\.|m\.|mobile\.|web\.)/, '');
  s = s.replace(/^fb\.com\//, 'facebook.com/');
  var q = '';
  var idm = s.match(/^facebook\.com\/profile\.php\?(?:.*&)?id=(\d+)/);
  if (idm) return 'facebook.com/profile.php?id=' + idm[1];
  s = s.split('#')[0].split('?')[0];
  s = s.replace(/\/+$/, '');
  return s + q;
}

if (typeof module !== 'undefined') module.exports = { tierOf, planDayIndex, computeAvail, chooseGift, normalizeSocial, TIER_LABEL };
