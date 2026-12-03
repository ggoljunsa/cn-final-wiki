// ============================================================
// base64_encode — L18 p.14: 3 bytes (11001100 10000001 00111001) → 6 bit 씩 네 조각 (51, 8, 4, 57) → z I E 5
//   0–1.5 non-ASCII 3 bytes → 1.5–3.5 24 bit 를 이어 붙임 → 3.5–5.5 6 bit 씩 자름 → 5.5–7.5 값 51 8 4 57
//   → 7.5–9.5 Base64 문자 z I E 5 → 9.5–12 문자마다 8 bit 로 보냄: 24 → 32 bit (33% overhead)
// ============================================================
window.ANIMS = window.ANIMS || {};
ANIMS["base64_encode"] = {
  title: "Base64 — 3 bytes 가 4 문자가 되는 12초",
  desc: "p.14 의 예를 그대로 옮겼다. 24 bit 를 6 bit 씩 네 조각으로 자르고, 조각마다 ASCII 문자 하나로 바꾼다. 문자는 8 bit 로 가니 24 bit 가 32 bit 가 된다. [[Base64와 quoted-printable]] · [[MIME]]",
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

    var bytes = ["11001100", "10000001", "00111001"];
    var bits = bytes.join("");
    var chunks = [], vals = [], alpha = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    for (var i = 0; i < 4; i++) { chunks.push(bits.substr(i * 6, 6)); vals.push(parseInt(bits.substr(i * 6, 6), 2)); }
    var chars = vals.map(function (v) { return alpha.charAt(v); });
    var ascii = chars.map(function (ch) { var b = ch.charCodeAt(0).toString(2); while (b.length < 8) b = "0" + b; return b; });
    var chunkCol = [C.a, C.o, C.g, C.red], chunkFill = [C.aL, C.oL, C.gL, "#fbe3e7"];

    var s = '<svg viewBox="0 0 760 370" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Base64 인코딩 애니메이션">';
    s += '<rect x="0" y="0" width="760" height="370" fill="#fff"/>';
    [
      [0, 1.5, "SMTP 로 못 보내는 non-ASCII data 3 bytes"],
      [1.5, 3.5, "세 byte 를 이어 붙이면 24 bit 다 (combine)"],
      [3.5, 5.5, "24 bit 를 6 bit 씩 네 조각으로 자른다 (split)"],
      [5.5, 7.5, "조각마다 0–63 사이의 값이 된다: 51, 8, 4, 57"],
      [7.5, 9.5, "Base64 converter 가 값마다 ASCII 문자 하나를 고른다: z I E 5"],
      [9.5, D, "문자 하나는 8 bit 로 보낸다. 24 bit → 32 bit, 33% 더 무겁다"]
    ].forEach(function (c) { s += vis(c[0], c[1], txt(380, 26, c[2], 14, C.ink, ' font-weight="700"')); });

    var CW = 20, X0 = 140;
    // 1행: 3 bytes
    s += txt(70, 74, "3 bytes", 12, C.muted, ' font-weight="700"');
    bytes.forEach(function (b, k) {
      var x = X0 + k * 8 * CW;
      s += '<rect x="' + x + '" y="56" width="' + (8 * CW) + '" height="28" fill="#f7f7f7" stroke="#888"/>';
      s += txt(x + 4 * CW, 75, b, 15, C.ink, ' font-family="monospace" letter-spacing="3"');
    });
    s += txt(X0 + 12 * CW, 100, "Non-ASCII data (8 bit × 3 = 24 bit)", 11, C.muted);

    // 2행: 24 bit, 6 bit 조각 색
    s += vis(1.5, D, txt(70, 146, "24 bit", 12, C.muted, ' font-weight="700"'));
    for (var j = 0; j < 24; j++) {
      var x = X0 + j * CW, ch = Math.floor(j / 6);
      var cell = '<rect x="' + x + '" y="128" width="' + CW + '" height="28" fill="#fff" stroke="#bbb">';
      cell += '<animate attributeName="fill" values="#fff;#fff;' + chunkFill[ch] + ';' + chunkFill[ch] + '" keyTimes="0;' + r4(3.5 / D) + ';' + r4(3.7 / D) + ';1" dur="' + D + 's" fill="freeze"/></rect>';
      cell += txt(x + CW / 2, 147, bits.charAt(j), 14, C.ink, ' font-family="monospace"');
      s += vis(1.5, D, cell);
    }
    for (var k2 = 1; k2 < 4; k2++) {
      s += vis(3.5, D, '<line x1="' + (X0 + k2 * 6 * CW) + '" y1="120" x2="' + (X0 + k2 * 6 * CW) + '" y2="164" stroke="' + C.red + '" stroke-width="2.5"/>');
    }
    // 3행: 값
    s += vis(5.5, D, txt(70, 200, "값", 12, C.muted, ' font-weight="700"'));
    chunks.forEach(function (c, k) {
      var cx = X0 + (k * 6 + 3) * CW;
      s += vis(5.5, D, '<line x1="' + cx + '" y1="160" x2="' + cx + '" y2="182" stroke="#888" stroke-width="1.5"/>' + txt(cx, 200, c + " = " + vals[k], 14, chunkCol[k], ' font-weight="700" font-family="monospace"'));
    });
    // 4행: 문자
    s += vis(7.5, D, '<rect x="' + X0 + '" y="214" width="' + (24 * CW) + '" height="22" rx="4" fill="' + C.aL + '" stroke="' + C.a + '"/>' + txt(X0 + 12 * CW, 229, "Base64 converter (0–25 A–Z, 26–51 a–z, 52–61 0–9, 62 +, 63 /)", 11, C.ink));
    s += vis(7.5, D, txt(70, 268, "문자", 12, C.muted, ' font-weight="700"'));
    chars.forEach(function (c, k) {
      var cx = X0 + (k * 6 + 3) * CW;
      s += vis(7.5, D, '<rect x="' + (cx - 22) + '" y="248" width="44" height="30" rx="4" fill="#444"/>' + txt(cx, 270, c, 18, "#fff", ' font-weight="700" font-family="monospace"'));
    });
    // 5행: 8 bit 로 보냄
    s += vis(9.5, D, txt(70, 314, "보내는 bit", 12, C.muted, ' font-weight="700"'));
    ascii.forEach(function (b, k) {
      var cx = X0 + (k * 6 + 3) * CW;
      s += vis(9.5, D, txt(cx, 314, b, 13, chunkCol[k], ' font-family="monospace" font-weight="700"'));
    });
    s += vis(9.5, D, txt(380, 340, "보낸 양 4 × 8 = 32 bit, 원래 3 × 8 = 24 bit → (32 − 24) / 24 = 33% overhead", 13, C.red, ' font-weight="700"'));
    s += txt(380, 362, "6 bit 마다 2 bit 가 덧붙는 셈이다. 대신 어떤 data 든 ASCII 로 바뀐다", 12, C.muted);
    s += '</svg>';
    return s;
  }
};
