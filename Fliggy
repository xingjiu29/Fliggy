function b64dec(s) {
  var c = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  var out = [], buf = 0, bits = 0;
  for (var i = 0; i < s.length; i++) {
    var ch = s.charAt(i);
    if (ch === "=") break;
    var v = c.indexOf(ch);
    if (v < 0) continue;
    buf = (buf << 6) | v;
    bits += 6;
    if (bits >= 8) { bits -= 8; out.push((buf >> bits) & 0xff); }
  }
  return out;
}
function b64enc(bytes) {
  var c = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  var out = "";
  for (var i = 0; i < bytes.length; i += 3) {
    var b0 = bytes[i];
    var b1 = i + 1 < bytes.length ? bytes[i + 1] : 0;
    var b2 = i + 2 < bytes.length ? bytes[i + 2] : 0;
    out += c.charAt(b0 >> 2);
    out += c.charAt(((b0 & 3) << 4) | (b1 >> 4));
    out += i + 1 < bytes.length ? c.charAt(((b1 & 15) << 2) | (b2 >> 6)) : "=";
    out += i + 2 < bytes.length ? c.charAt(b2 & 63) : "=";
  }
  return out;
}
function utf8dec(bytes) {
  var s = "";
  for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  try { return decodeURIComponent(escape(s)); } catch (e) { return s; }
}
function utf8enc(str) {
  var s = unescape(encodeURIComponent(str));
  var a = [];
  for (var i = 0; i < s.length; i++) a.push(s.charCodeAt(i));
  return a;
}
var BLOCK = [
  "常用信息", "发票抬头", "我的挑战", "联订任务", "商家入驻",
  "最高可借", "借钱精选", "我的钱包", "超值福利", "新人专",
  "特价机票", "特价酒店", "飞猪榜单", "演出赛事", "爆款直播", "跨年",
  "全国特价", "大牌乐", "热门榜单", "热搜榜"
];
function isBlocked(obj) {
  if (!obj || typeof obj !== "object") return false;
  var s = JSON.stringify(obj);
  if (s.length > 3000) return false;
  for (var i = 0; i < BLOCK.length; i++) {
    if (s.indexOf(BLOCK[i]) >= 0) return true;
  }
  return false;
}
function prune(o, depth) {
  if (!o || typeof o !== "object" || depth > 12) return o;
  if (Array.isArray(o)) {
    var arr = [];
    for (var i = 0; i < o.length; i++) {
      if (isBlocked(o[i])) continue;
      arr.push(prune(o[i], depth + 1));
    }
    return arr;
  }
  Object.keys(o).forEach(function (k) {
    if (isBlocked(o[k])) { delete o[k]; return; }
    o[k] = prune(o[k], depth + 1);
  });
  return o;
}
var url = $request.url;
var raw = ($response.body || "").trim();
var text = raw.charAt(0) === "{" ? raw : utf8dec(b64dec(raw));
var j;
try { j = JSON.parse(text); } catch (e) { $done({}); throw new Error("parse"); }
if (/availablesplashstrategies/.test(url)) {
  j.data = { ctx: { strategyMessages: [] } };
  j.ret = ["SUCCESS::调用成功"];
}
if (/mtop\.trip\.badge\.query/.test(url)) {
  if (j.data && j.data.badgeDTOList) j.data.badgeDTOList = [];
}
if (/mtop\.trip\.search\.hotword\.rax/.test(url)) {
  j.data = [];
}
if (/ssif\.pattern\.home/.test(url) && j.data && j.data.hierarchy) {
  var hi = j.data.hierarchy;
  var st = hi.structure || {};
  var kids = st[hi.root] || [];
  st[hi.root] = kids.filter(function (id) { return !/guess/i.test(id); });
  Object.keys(st).forEach(function (k) {
    if (/guess_you_like|guessyoulike|guess_item/i.test(k)) delete st[k];
  });
  hi.structure = st;
  if (j.data.dataSourceResult) {
    Object.keys(j.data.dataSourceResult).forEach(function (k) {
      if (/guessyoulike|guess_you_like/i.test(k)) delete j.data.dataSourceResult[k];
    });
  }
  j.data = prune(j.data, 0);
}
if (/mtop\.trip\.my\.myzonemiscnew/.test(url)) {
  j.data = prune(j.data, 0);
}
if (/mtop\.trip\.traffic\.homepage\.gateway/.test(url)) {
  var kill = /marketing|coupon|benefit|newuser|new_user|activity|gift/i;
  (function strip(o, d) {
    if (!o || typeof o !== "object" || d > 8) return;
    if (Array.isArray(o)) { for (var i = 0; i < o.length; i++) strip(o[i], d + 1); return; }
    Object.keys(o).forEach(function (k) {
      if (kill.test(k)) { delete o[k]; return; }
      strip(o[k], d + 1);
    });
  })(j.data, 0);
}
if (/mtop\.fliggy\.guide\.pattern\.route/.test(url) && j.data) {
  var drop = /coupon|new_user|newuser|poplayer|benefit/i;
  Object.keys(j.data).forEach(function (k) {
    if (drop.test(k)) delete j.data[k];
  });
}
if (/mtop\.trip\.cheap\.flight\.suggest/.test(url)) {
  j.data = prune(j.data, 0);
}
$done({ body: b64enc(utf8enc(JSON.stringify(j))) });
