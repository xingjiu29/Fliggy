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
function dropByText(root, words, limit) {
  if (!limit) limit = 2500;
  (function walk(o, d) {
    if (!o || typeof o !== "object" || d > 10) return;
    if (Array.isArray(o)) {
      for (var i = o.length - 1; i >= 0; i--) {
        var s = JSON.stringify(o[i]);
        var hit = false;
        if (s && s.length < limit) {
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
function removeByTitle(root, target) {
  var removed = 0;
  (function walk(o) {
    if (!o || typeof o !== "object") return;
    if (Array.isArray(o)) {
      for (var i = o.length - 1; i >= 0; i--) {
        var el = o[i];
        if (el && typeof el === "object" && el.title === target) {
          o.splice(i, 1);
          removed++;
        } else {
          walk(el);
        }
      }
      return;
    }
    Object.keys(o).forEach(function (k) { walk(o[k]); });
  })(root);
  return removed;
}
function bodyToString(bodyRaw) {
  if (bodyRaw === null || bodyRaw === undefined) return "";
  if (typeof bodyRaw === "string") return bodyRaw.replace(/^\s+|\s+$/g, "");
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
if (/thirdscreen\.get/.test(url) && j.data) {
  removeByTitle(j.data, "看了又看");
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
}
$done({ body: b64enc(utf8enc(JSON.stringify(j))) });
