// ============================================================
// smtp_session — L18 p.9–10: SMTP 세션 한 번 (client C, server S, TCP port 25)
//   0–1 TCP 연결 → 1–3.4 Connection (220, HELO, 250) → 3.4–9.8 Transfer (MAIL FROM, RCPT TO, DATA, 354, ".", 250)
//   → 9.8–11.4 Termination (QUIT, 221) → 11.4–14 요점: 한 단계씩 확인 받는다
// ============================================================
window.ANIMS = window.ANIMS || {};
ANIMS["smtp_session"] = {
  title: "SMTP 세션 — 명령과 응답이 한 줄씩 오가는 14초",
  desc: "p.10 의 세션을 그대로 옮겼다. client 가 명령(HELO, MAIL FROM, RCPT TO, DATA, QUIT)을 보내고 server 가 세 자리 code(220, 250, 354, 221)로 답한다. [[SMTP]]",
  duration: 14,
  build: function () {
    var D = 14;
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
    var XL = 170, XR = 600;
    var s = '<svg viewBox="0 0 760 410" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="SMTP 세션 애니메이션">';
    s += '<defs>';
    [["a", C.a], ["g", C.g]].forEach(function (m) {
      s += '<marker id="smtps_' + m[0] + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="' + m[1] + '"/></marker>';
    });
    s += '</defs><rect x="0" y="0" width="760" height="410" fill="#fff"/>';
    [
      [0, 1.0, "client 가 server 의 TCP port 25 로 연결한다 (TCP 는 연결부터)"],
      [1.0, 3.4, "Connection: server 가 220 으로 준비됐다고 알리고, client 가 HELO 로 인사한다"],
      [3.4, 6.2, "Transfer: 보내는 사람(MAIL FROM)과 받는 사람(RCPT TO)을 하나씩 확인 받는다"],
      [6.2, 9.8, "DATA → 354 를 받고 본문을 보낸다. “.” 한 줄이 본문의 끝이다"],
      [9.8, 11.4, "Termination: QUIT → 221 closing"],
      [11.4, D, "명령마다 응답 code 를 받고 다음으로 간다. 주소가 틀리면 250 OK 가 안 온다"]
    ].forEach(function (c) { s += vis(c[0], c[1], txt(380, 24, c[2], 14, C.ink, ' font-weight="700"')); });

    s += '<rect x="' + (XL - 60) + '" y="38" width="120" height="26" rx="4" fill="' + C.aL + '" stroke="' + C.a + '"/>' + txt(XL, 56, "Client (C)", 13, C.ink, ' font-weight="700"');
    s += '<rect x="' + (XR - 60) + '" y="38" width="120" height="26" rx="4" fill="' + C.gL + '" stroke="' + C.g + '"/>' + txt(XR, 56, "Server (S) :25", 13, C.ink, ' font-weight="700"');
    s += '<line x1="' + XL + '" y1="64" x2="' + XL + '" y2="372" stroke="#999"/><line x1="' + XR + '" y1="64" x2="' + XR + '" y2="372" stroke="#999"/>';
    s += vis(0.2, D, '<rect x="' + (XL + 10) + '" y="68" width="' + (XR - XL - 20) + '' + '" height="14" rx="7" fill="#f2f2f2" stroke="#bbb"/>' + txt(385, 79, "TCP connection (port 25)", 10, C.muted));

    var msgs = [
      ["S", "220 mail.example.com ready", 1.0],
      ["C", "HELO alice.example.org", 1.8],
      ["S", "250 OK", 2.6],
      ["C", "MAIL FROM:&lt;alice@example.org&gt;", 3.4],
      ["S", "250 OK", 4.1],
      ["C", "RCPT TO:&lt;bob@example.com&gt;", 4.8],
      ["S", "250 OK", 5.5],
      ["C", "DATA", 6.2],
      ["S", "354 Start mail input", 6.9],
      ["C", "…message lines… then a line with only “.”", 7.7],
      ["S", "250 OK", 8.9],
      ["C", "QUIT", 9.8],
      ["S", "221 closing", 10.6]
    ];
    var y0 = 106, dy = 21;
    msgs.forEach(function (m, i) {
      var y = Math.round(y0 + i * dy), t0 = m[2], t1 = t0 + 0.55;
      var fromC = m[0] === "C";
      var x1 = fromC ? XL : XR, x2 = fromC ? XR - 2 : XL + 2, col = fromC ? C.a : C.g;
      var len = Math.abs(x2 - x1);
      var g = '<g opacity="0">';
      g += '<line x1="' + x1 + '" y1="' + y + '" x2="' + x2 + '" y2="' + y + '" stroke="' + col + '" stroke-width="2" marker-end="url(#smtps_' + (fromC ? "a" : "g") + ')" stroke-dasharray="' + len + '" stroke-dashoffset="' + len + '">';
      g += '<animate attributeName="stroke-dashoffset" values="' + len + ';' + len + ';0;0" keyTimes="0;' + r4(t0 / D) + ';' + r4(t1 / D) + ';1" dur="' + D + 's" fill="freeze"/></line>';
      g += txt(385, y - 5, m[1], 12, col, ' font-family="monospace" font-weight="700" stroke="#fff" stroke-width="4" paint-order="stroke"');
      g += show(t0, D) + '</g>';
      s += g;
    });
    // 단계 괄호 (왼쪽)
    function phase(i1, i2, label, t) {
      var ya = Math.round(y0 + i1 * dy - 12), yb = Math.round(y0 + i2 * dy + 3);
      return vis(t, D, '<path d="M100,' + ya + ' L94,' + ya + ' L94,' + yb + ' L100,' + yb + '" fill="none" stroke="' + C.o + '" stroke-width="1.5"/>' + txt(88, Math.round((ya + yb) / 2) + 4, label, 11, C.o, ' text-anchor="end" font-weight="700"'));
    }
    s += phase(0, 2, "Connection", 1.0);
    s += phase(3, 10, "Transfer", 3.4);
    s += phase(11, 12, "Termination", 9.8);
    // RCPT TO 강조
    s += vis(11.4, D, '<rect x="' + (XL + 30) + '" y="' + Math.round(y0 + 5 * dy - 16) + '" width="' + (XR - XL - 60) + '" height="' + Math.round(2 * dy + 2) + '" rx="4" fill="none" stroke="' + C.red + '" stroke-width="2"/>');
    s += vis(11.4, D, txt(680, Math.round(y0 + 5.6 * dy), "없는 주소면", 11, C.red, ' font-weight="700"') + txt(680, Math.round(y0 + 6.4 * dy), "여기서 멈춤", 11, C.red, ' font-weight="700"'));
    s += txt(380, 398, "명령 = keyword (+ argument), 응답 = 세 자리 code + text. 세 단계 모두 TCP port 25 위에서", 13, C.muted);
    s += '</svg>';
    return s;
  }
};
