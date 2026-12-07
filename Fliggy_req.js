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
function toStr(a) {
  var s = "";
  for (var i = 0; i < a.length; i++) s += String.fromCharCode(a[i]);
  try { return decodeURIComponent(escape(s)); } catch (e) { return s; }
}
function bodyToString(bodyRaw) {
  if (bodyRaw === null || bodyRaw === undefined) return "";
  if (typeof bodyRaw === "string") return bodyRaw.replace(/^\s+|\s+$/g, "");
  if (typeof bodyRaw === "object" && typeof bodyRaw.length === "number") {
    var bytes = [];
    for (var i = 0; i < bodyRaw.length; i++) bytes.push(bodyRaw[i] & 0xff);
    return toStr(bytes).replace(/^\s+|\s+$/g, "");
  }
  return String(bodyRaw);
}
var raw = bodyToString($request.body);
var text = raw;
try { text = decodeURIComponent(raw); } catch (e) {}
var decoded = text;
if (text.charAt(0) !== "{") {
  try { decoded = toStr(b64dec(text)); } catch (e) { decoded = text; }
}
var pos = decoded.indexOf("data=");
if (pos >= 0) {
  try { decoded = decodeURIComponent(decoded.slice(pos + 5)); } catch (e) {}
}
var HOME = /TRIPHomeDataHelper/;
var SEARCH = /SearchResult|searchResult|FlightList|HotelList|listsearch|srpData/i;
if (HOME.test(decoded) && !SEARCH.test(decoded)) {
  var payload = JSON.stringify({ code: 200, data: {}, ret: ["SUCCESS::调用成功"], v: "1.0" });
  $done({
    response: {
      status: 200,
      headers: { "Content-Type": "application/json" },
      body: payload
    }
  });
} else {
  $done({});
}
