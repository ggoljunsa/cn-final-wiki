// ============================================================
// email_push_pull — L18 p.4·p.7: Alice → her mail server → Bob's mail server → Bob
//   0–1.5 세 agent 소개 → 1.5–3.5 ①② UA 가 쓰고 MTA client 가 push (SMTP 1) → 3.5–5.5 ③④ spool(queue)
//   → 5.5–7.5 ⑤ server 끼리 push (SMTP 2) → 7.5–9.5 ⑥⑦ Bob 의 mailbox 에 쌓임 → 9.5–11.5 ⑧⑨ Bob 의 MAA client 가 pull
//   → 11.5–13 요점: MTA 두 번(push), MAA 한 번(pull)
// ============================================================
window.ANIMS = window.ANIMS || {};
ANIMS["email_push_pull"] = {
  title: "e-mail — push 두 번, pull 한 번 (13초)",
  desc: "p.4 그림을 단순화했다. Alice 의 메일이 MTA(SMTP)로 두 번 push 되고, 마지막 구간은 Bob 쪽 MAA(POP3/IMAP4)가 pull 한다. [[e-mail 세 agent]] · [[SMTP]] · [[POP3와 IMAP4]]",
  duration: 13,
  build: function () {
    var D = 13;
    var C = { a: "#1d65b3", aL: "#dbe8f7", g: "#2e9e4f", gL: "#dff3e4", o: "#e09a40", oL: "#fdeec2", p: "#7b4fb0", pL: "#efe6f8", dev: "#3b2f4a", devL: "#efe9f6", red: "#d6465f", muted: "#777", ink: "#222" };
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
    function box(x, y, w, h, fill, stroke, label, size) {
      return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="4" fill="' + fill + '" stroke="' + stroke + '"/>' + txt(x + w / 2, y + h / 2 + 4, label, size || 12, C.ink, ' font-weight="700"');
    }
    function arrow(x1, y1, x2, y2, col, mk, t0, t1) {
      var len = Math.round(Math.sqrt((x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1)));
      var s = '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + col + '" stroke-width="2.5" marker-end="url(#epp_' + mk + ')" stroke-dasharray="' + len + '" stroke-dashoffset="' + len + '">';
      s += '<animate attributeName="stroke-dashoffset" values="' + len + ';' + len + ';0;0" keyTimes="0;' + r4(t0 / D) + ';' + r4(t1 / D) + ';1" dur="' + D + 's" fill="freeze"/></line>';
      return vis(t0, D, s);
    }
    var s = '<svg viewBox="0 0 760 360" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="e-mail push pull 애니메이션">';
    s += '<defs>';
    [["a", C.a], ["p", C.p]].forEach(function (m) {
      s += '<marker id="epp_' + m[0] + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="' + m[1] + '"/></marker>';
    });
    s += '</defs><rect x="0" y="0" width="760" height="360" fill="#fff"/>';
    [
      [0, 1.5, "세 agent: UA 는 쓰고 읽고, MTA 는 push 하고, MAA 는 pull 한다"],
      [1.5, 3.5, "①② Alice 가 UA 로 쓰고, MTA client 가 자기 mail server 로 push 한다 (SMTP)"],
      [3.5, 5.5, "③④ MTA server 가 받은 메일을 spool(queue)에 넣고 MTA client 에 넘긴다"],
      [5.5, 7.5, "⑤ mail server 끼리 Internet 으로 한 번 더 push 한다 (SMTP 두 번째)"],
      [7.5, 9.5, "⑥⑦ Bob 쪽 MTA server 가 받아 Bob 의 mailbox 에 넣는다. 여기서 멈춘다"],
      [9.5, 11.5, "⑧⑨ Bob 이 읽고 싶을 때 MAA client 가 MAA server 에서 pull 한다 (POP3 / IMAP4)"],
      [11.5, D, "MTA 는 두 군데(push, SMTP), MAA 는 마지막 한 군데(pull)"]
    ].forEach(function (c) { s += vis(c[0], c[1], txt(380, 26, c[2], 14, C.ink, ' font-weight="700"')); });

    // Alice / Bob
    s += '<rect x="22" y="128" width="86" height="64" rx="6" fill="' + C.aL + '" stroke="' + C.a + '"/>' + txt(65, 150, "Alice", 14, C.ink, ' font-weight="700"');
    s += box(34, 160, 62, 24, "#fff", C.a, "UA", 12);
    s += '<rect x="652" y="128" width="86" height="64" rx="6" fill="' + C.gL + '" stroke="' + C.g + '"/>' + txt(695, 150, "Bob", 14, C.ink, ' font-weight="700"');
    s += box(664, 160, 62, 24, "#fff", C.g, "UA", 12);

    // Alice 의 mail server
    s += '<rect x="170" y="62" width="150" height="200" rx="6" fill="' + C.devL + '" stroke="' + C.dev + '"/>' + txt(245, 280, "Alice 의 mail server", 12, C.dev, ' font-weight="700"');
    s += box(190, 78, 110, 30, C.aL, C.a, "MTA server", 12);
    s += box(205, 140, 80, 34, "#fff", C.muted, "spool", 12);
    s += box(190, 208, 110, 30, C.aL, C.a, "MTA client", 12);
    // Bob 의 mail server
    s += '<rect x="440" y="62" width="150" height="200" rx="6" fill="' + C.devL + '" stroke="' + C.dev + '"/>' + txt(515, 280, "Bob 의 mail server", 12, C.dev, ' font-weight="700"');
    s += box(460, 208, 110, 30, C.aL, C.a, "MTA server", 12);
    s += box(475, 140, 80, 34, "#fff", C.muted, "mailbox", 12);
    s += box(460, 78, 110, 30, C.pL, C.p, "MAA server", 12);

    // 화살표: ①② push, ③④ 내부, ⑤ push, ⑥⑦ 내부, ⑧ pull
    s += arrow(108, 160, 188, 96, C.a, "a", 1.5, 2.8);
    s += vis(1.5, D, txt(130, 112, "push", 12, C.a, ' font-weight="700"'));
    s += arrow(245, 108, 245, 138, C.a, "a", 3.5, 4.2);
    s += arrow(245, 174, 245, 206, C.a, "a", 4.4, 5.2);
    s += arrow(300, 228, 458, 228, C.a, "a", 5.5, 6.9);
    s += '<ellipse cx="380" cy="246" rx="36" ry="12" fill="#f2f2f2" stroke="#bbb"/>' + txt(380, 250, "Internet", 11, C.muted);
    s += vis(5.5, D, txt(380, 220, "push", 12, C.a, ' font-weight="700"'));
    s += arrow(515, 206, 515, 176, C.a, "a", 7.5, 8.2);
    s += arrow(515, 140, 515, 110, C.p, "p", 8.4, 9.2);
    s += vis(9.5, D, '<line x1="660" y1="150" x2="572" y2="98" stroke="' + C.p + '" stroke-width="1.5" stroke-dasharray="4 3"/>' + txt(602, 142, "요청", 11, C.p));
    s += arrow(572, 92, 650, 140, C.p, "p", 9.9, 11.0);
    s += vis(9.9, D, txt(632, 84, "pull", 12, C.p, ' font-weight="700"'));

    // 메일 봉투 (움직임)
    var env = '<g><rect x="-13" y="-9" width="26" height="18" rx="2" fill="' + C.oL + '" stroke="' + C.o + '" stroke-width="1.5"/><path d="M-13,-9 L0,2 L13,-9" fill="none" stroke="' + C.o + '" stroke-width="1.5"/>';
    var kt = [0, 1.5, 2.8, 3.5, 4.2, 4.4, 5.2, 5.5, 6.9, 7.5, 8.2, 8.4, 9.2, 9.9, 11.0, D];
    var pos = ["65,112", "65,112", "245,93", "245,93", "245,157", "245,157", "245,223", "300,223", "460,223", "515,223", "515,157", "515,157", "515,93", "515,93", "695,112", "695,112"];
    env += '<animateTransform attributeName="transform" type="translate" values="' + pos.join(";") + '" keyTimes="' + kt.map(function (t) { return r4(t / D); }).join(";") + '" dur="' + D + 's" fill="freeze"/></g>';
    s += env;

    // 아래 구간 표시
    function bracket(x1, x2, label, col, t) {
      return vis(t, D, '<path d="M' + x1 + ',300 L' + x1 + ',308 L' + x2 + ',308 L' + x2 + ',300" fill="none" stroke="' + col + '" stroke-width="1.5"/>' + txt((x1 + x2) / 2, 326, label, 12, col, ' font-weight="700"'));
    }
    s += bracket(30, 240, "① MTA — SMTP (push)", C.a, 2.8);
    s += bracket(250, 510, "② MTA — SMTP (push)", C.a, 6.9);
    s += bracket(520, 735, "③ MAA — POP3 / IMAP4 (pull)", C.p, 11.0);

    s += txt(380, 350, "push 는 보내는 쪽 client 가, pull 은 받는 쪽 client 가 시작한다", 13, C.muted);
    s += '</svg>';
    return s;
  }
};
