// ============================================================
// cookie_flow — L17 p.22–26: stateless HTTP 에 cookie 로 state 를 더하기
//   0–1.5 stateless → 1.5–3.5 ① first request, server 가 client 정보 저장 → 3.5–5.5 ② response + Set-Cookie: id=12343,
//   browser 가 cookie directory 에 server domain 별로 저장 → 5.5–7.5 ③ next request + Cookie: id=12343
//   → 7.5–9.5 server "I know this client" → 9.5–12 browser 는 해석하지 않는다 (made by the server, eaten by the server)
// ============================================================
window.ANIMS = window.ANIMS || {};
ANIMS["cookie_flow"] = {
  title: "cookie — server 가 만들고 server 가 먹는 12초",
  desc: "첫 요청에 server 가 Set-Cookie 로 cookie 를 주고, browser 는 server domain 별로 저장했다가 다음 요청에 Cookie 로 돌려준다(p.23–26). [[cookie]] · [[HTTP]]",
  duration: 12,
  build: function () {
    var D = 12;
    var C = { a: "#1d65b3", aL: "#dbe8f7", g: "#2e9e4f", gL: "#dff3e4", o: "#e09a40", oL: "#fdeec2", red: "#d6465f", muted: "#777", ink: "#222" };
    function r4(v) { return Math.round(v * 10000) / 10000; }
    function txt(x, y, s, size, fill, extra) {
      return '<text x="' + x + '" y="' + y + '" font-size="' + (size || 13) + '" fill="' + (fill || C.ink) + '"' + (/text-anchor/.test(extra || "") ? "" : ' text-anchor="middle"') + (extra || "") + '>' + s + '</text>';
    }
    function show(from, to) {
      var a = r4(from / D), b = r4(Math.min(1, (from + 0.12) / D));
      if (to >= D) return '<animate attributeName="opacity" values="0;0;1;1" keyTimes="0;' + a + ';' + b + ';1" dur="' + D + 's" fill="freeze"/>';
      var c = r4(Math.max(b, (to - 0.12) / D)), d = r4(to / D);
      return '<animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;' + a + ';' + b + ';' + c + ';' + d + ';1" dur="' + D + 's" fill="freeze"/>';
    }
    function vis(from, to, inner) { return '<g opacity="0">' + inner + show(from, to) + '</g>'; }
    var XL = 150, XR = 610;
    function arrow(dir, y, label, t0, t1, col, mk) {
      var x1 = dir > 0 ? XL : XR, x2 = dir > 0 ? XR : XL, y2 = y + 14;
      var len = Math.round(Math.sqrt((x2 - x1) * (x2 - x1) + 14 * 14));
      var s = '<g opacity="0">';
      s += '<line x1="' + x1 + '" y1="' + y + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + col + '" stroke-width="2.5" marker-end="url(#ckf_' + mk + ')" stroke-dasharray="' + len + '" stroke-dashoffset="' + len + '">';
      s += '<animate attributeName="stroke-dashoffset" values="' + len + ';' + len + ';0;0" keyTimes="0;' + r4(t0 / D) + ';' + r4(t1 / D) + ';1" dur="' + D + 's" fill="freeze"/></line>';
      s += txt(380, y - 7, label, 13, col, ' font-weight="700"');
      s += show(t0, D) + '</g>';
      return s;
    }
    var s = '<svg viewBox="0 0 760 370" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="cookie 동작 애니메이션">';
    s += '<defs>';
    [["a", C.a], ["o", C.o]].forEach(function (m) {
      s += '<marker id="ckf_' + m[0] + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="' + m[1] + '"/></marker>';
    });
    s += '</defs><rect x="0" y="0" width="760" height="370" fill="#fff"/>';
    [
      [0, 1.5, "HTTP 는 stateless: server 는 앞선 요청을 기억하지 않는다"],
      [1.5, 3.5, "① 첫 요청. server 가 client 정보를 저장한다 (creating)"],
      [3.5, 5.5, "② response 에 Set-Cookie 를 싣는다. browser 는 server domain 별로 저장한다"],
      [5.5, 7.5, "③ 같은 server 로 다음 요청을 보낼 때 browser 가 Cookie 를 붙인다 (using)"],
      [7.5, 9.5, "server 가 자기 장부에서 id 를 찾는다: “I know this client” (old client)"],
      [9.5, D, "browser 는 저장했다가 돌려줄 뿐, cookie 내용을 해석하지 않는다"]
    ].forEach(function (c) { s += vis(c[0], c[1], txt(380, 26, c[2], 14, C.ink, ' font-weight="700"')); });

    // 두 끝
    s += '<rect x="95" y="44" width="110" height="28" rx="4" fill="' + C.aL + '" stroke="' + C.a + '"/>' + txt(XL, 63, "Browser", 14, C.ink, ' font-weight="700"');
    s += '<rect x="555" y="44" width="110" height="28" rx="4" fill="' + C.gL + '" stroke="' + C.g + '"/>' + txt(XR, 63, "Server", 14, C.ink, ' font-weight="700"');
    s += '<line x1="' + XL + '" y1="72" x2="' + XL + '" y2="232" stroke="#999"/><line x1="' + XR + '" y1="72" x2="' + XR + '" y2="232" stroke="#999"/>';

    s += arrow(1, 100, "① first request", 1.5, 2.8, C.a, "a");
    s += arrow(-1, 148, "② response + Set-Cookie: id=12343", 3.5, 4.8, C.o, "o");
    s += arrow(1, 196, "③ next request + Cookie: id=12343", 5.5, 6.8, C.a, "a");

    // server 장부
    s += '<rect x="470" y="246" width="270" height="74" rx="6" fill="#f7f7f7" stroke="' + C.g + '"/>';
    s += txt(605, 264, "server 의 client 정보", 12, C.g, ' font-weight="700"');
    s += vis(2.4, D, txt(605, 288, "id=12343 → 장바구니: 책 2 권", 13, C.ink));
    s += vis(7.5, 9.5, '<rect x="478" y="274" width="254" height="22" rx="4" fill="none" stroke="' + C.red + '" stroke-width="2"/>');
    s += vis(7.5, D, txt(605, 311, "찾았다 → 예전 client", 12, C.red, ' font-weight="700"'));
    s += vis(7.5, D, '<rect x="630" y="206" width="124" height="26" rx="13" fill="' + C.gL + '" stroke="' + C.g + '"/>' + txt(692, 224, "I know this client", 12, C.g, ' font-weight="700"'));

    // browser cookie directory
    s += '<rect x="20" y="246" width="290" height="74" rx="6" fill="#f7f7f7" stroke="' + C.a + '"/>';
    s += txt(165, 264, "browser 의 cookie directory", 12, C.a, ' font-weight="700"');
    s += vis(4.9, D, '<rect x="34" y="274" width="262" height="24" rx="4" fill="' + C.oL + '" stroke="' + C.o + '"/>' + txt(165, 291, "shop server domain : id=12343", 13, C.ink));
    s += vis(9.5, D, txt(165, 313, "id 가 무슨 뜻인지 browser 는 모른다 (해석 X)", 12, C.red, ' font-weight="700"'));

    s += txt(380, 352, "Made by the server, eaten by the server: stateless HTTP 에 state 를 더하는 장치", 13, C.muted);
    s += '</svg>';
    return s;
  }
};
