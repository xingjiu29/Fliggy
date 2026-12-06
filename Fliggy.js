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
function dropByText(root, words) {
  (function walk(o, d) {
    if (!o || typeof o !== "object" || d > 10) return;
    if (Array.isArray(o)) {
      for (var i = o.length - 1; i >= 0; i--) {
        var s = JSON.stringify(o[i]);
        var hit = false;
        if (s && s.length < 2500) {
          for (var k = 0; k < words.length; k++) {
            if (s.indexOf(words[k]) >= 0) { hit = true; break; }
          }
        }
        if (hit) o.splice(i, 1);
        else walk(o[i], d + 1);
      }
      return;
    }
    Object.keys(o).forEach(function (k) { walk(o[k], d + 1); });
  })(root, 0);
  return root;
}
var SUBPAGE = [
  "品牌闪促", "特价酒店", "特价机票", "找优惠", "猜你喜欢",
  "飞行挑战", "小助手", "出发灵感", "城市热销", "租车指南",
  "更多出行", "双截棍", "回旋镖", "低价地图", "出行指南",
  "新客专享", "早鸟", "专属低价", "省钱专区", "热销推荐",
  "热门旅行攻略", "爆款直播", "跨年住好房", "省钱推荐",
  "精品民宿", "特价民宿", "亲子出游", "旅居好房", "精品套餐",
  "热销精选", "元旦飞", "机酒联订", "出行返现", "大牌专区",
  "城市热销车型"
];
var BANNER_KEY = /banner|swiper|carousel|brickList|advList|topBanner|headBanner|floatLayer/i;
function stripBannerModules(root) {
  (function walk(o, d) {
    if (!o || typeof o !== "object" || d > 8) return;
    if (Array.isArray(o)) {
      for (var i = o.length - 1; i >= 0; i--) walk(o[i], d + 1);
      return;
    }
    Object.keys(o).forEach(function (k) {
      var v = o[k];
      if (Array.isArray(v) && BANNER_KEY.test(k)) {
        o[k] = [];
        return;
      }
      if (Array.isArray(v)) {
        for (var i = v.length - 1; i >= 0; i--) {
          var s = JSON.stringify(v[i]);
          if (s && s.length < 3000 && BANNER_KEY.test(s) && /imgUrl|image|picUrl|coverUrl/i.test(s)) {
            v.splice(i, 1);
          } else {
            walk(v[i], d + 1);
          }
        }
        return;
      }
      walk(v, d + 1);
    });
  })(root, 0);
  return root;
}
function bodyToString(bodyRaw) {
  if (bodyRaw === null || bodyRaw === undefined) return "";
  if (typeof bodyRaw === "string") {
    return bodyRaw.replace(/^\s+|\s+$/g, "");
  }
  if (typeof bodyRaw === "object") {
    if (typeof bodyRaw.length === "number") {
      var bytes = [];
      for (var i = 0; i < bodyRaw.length; i++) bytes.push(bodyRaw[i] & 0xff);
      return utf8dec(bytes).replace(/^\s+|\s+$/g, "");
    }
    try { return JSON.stringify(bodyRaw); } catch (e) { return ""; }
  }
  return String(bodyRaw);
}
var url = $request.url;
var raw = bodyToString($response.body);
var text = raw;
if (text.charAt(0) !== "{" && text.charAt(0) !== "[") {
  text = utf8dec(b64dec(text));
}
var j;
try {
  j = JSON.parse(text);
} catch (e) {
  $done({});
  throw new Error("parse");
}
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
if (/myzonemiscnew/.test(url) && j.data && j.data.newData) {
  var nd = j.data.newData;
  var EMPTY = ["coupon365", "couponInfo", "h5IframeCards", "myZoneAssetToolVO", "myZoneToolV3"];
  EMPTY.forEach(function (k) {
    var v = nd[k];
    if (v === undefined) return;
    if (Array.isArray(v)) nd[k] = [];
    else if (v && typeof v === "object") {
      Object.keys(v).forEach(function (kk) { delete v[kk]; });
    }
  });
}
if (/thirdscreen\.get/.test(url) && j.data) {
  dropByText(j.data, ["看了又看"]);
}
if (/mtop\.trip\.hotel\.recommend/.test(url) && j.data) {
  dropByText(j.data, ["为你推荐", "天天特惠"]);
}
var PAGE_RE = /serverless\.api\.gateway|fcecore\.api\.mget|tfsug\.home|hotel\.hotelhome|hotel\.hotelsearchv2|hotel\.home\.hotrecommend|train\.homepage|train\.listsearch|flight\.listingsearch|traffic\.homepage\.gateway|tfsug\.|cheap\.flight\.suggest|guide\.pattern\.route|ftaxi\.promotion|cross\.home|pageresources|popresource/;
if (PAGE_RE.test(url) && j.data) {
  dropByText(j.data, SUBPAGE);
  stripBannerModules(j.data);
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
  dropByText(j.data, SUBPAGE);
  stripBannerModules(j.data);
}
$done({ body: b64enc(utf8enc(JSON.stringify(j))) });
