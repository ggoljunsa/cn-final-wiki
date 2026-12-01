// ============================================================
// ftp_data_open — L17 p.31–35: control 은 client 가, data 는 server 가 연다
//   0–1.5 초기(51000·52000 / 21·20) → 1.5–3.5 ① 51000 → 21 active open → 3.5–5.5 ② 52000 passive open(대기)
//   → 5.5–7.5 ③ PORT 52000 이 control 선을 타고 감 → 7.5–9.5 ④ 20 → 52000 active open = data connection
//   → 9.5–11.5 파일이 data connection 으로, 끝나면 닫힘(control 은 유지) → 11.5–13 active/passive = 첫 SYN
// ============================================================
window.ANIMS = window.ANIMS || {};
ANIMS["ftp_data_open"] = {
  title: "FTP — data connection 은 server 가 여는 13초",
  desc: "p.32–35 의 네 단계: ① client 51000 → 21 (active open) ② client 52000 에서 대기 (passive open) ③ PORT 52000 을 control connection 으로 ④ server 20 → 52000 (active open). [[FTP data connection 열기와 PORT command]] · [[FTP control connection과 data connection]]",
  duration: 13,
  build: function () {
    var D = 13;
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
    // x1 → x2 로 그려지는 화살표 (t0 에 시작, t1 에 다 그려짐)
    function drawLine(x1, y, x2, col, mk, t0, t1) {
      var len = Math.abs(x2 - x1);
      return '<line x1="' + x1 + '" y1="' + y + '" x2="' + x2 + '" y2="' + y + '" stroke="' + col + '" stroke-width="3" marker-end="url(#fdo_' + mk + ')" stroke-dasharray="' + len + '" stroke-dashoffset="' + len + '">' +
        '<animate attributeName="stroke-dashoffset" values="' + len + ';' + len + ';0;0" keyTimes="0;' + r4(t0 / D) + ';' + r4(t1 / D) + ';1" dur="' + D + 's" fill="freeze"/></line>';
    }
    var s = '<svg viewBox="0 0 760 370" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="FTP data connection 열기 애니메이션">';
    s += '<defs>';
    [["o", C.o], ["a", C.a]].forEach(function (m) {
      s += '<marker id="fdo_' + m[0] + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="' + m[1] + '"/></marker>';
    });
    s += '</defs><rect x="0" y="0" width="760" height="370" fill="#fff"/>';
    [
      [0, 1.5, "client 는 port 두 개(51000, 52000), server 는 21(control)·20(data)"],
      [1.5, 3.5, "① 세션 시작: client 가 51000 → 21 로 연결한다 (client: active open)"],
      [3.5, 5.5, "② client 가 임시 port 52000 을 열고 server 를 기다린다 (passive open)"],
      [5.5, 7.5, "③ PORT command 로 52000 을 알린다. 이미 열린 control connection 으로 간다"],
      [7.5, 9.5, "④ server 가 20 → 52000 으로 연결한다 (server: active open) = data connection"],
      [9.5, 11.5, "파일은 data connection 으로 간다. 파일이 끝나면 data 만 닫고 control 은 유지"],
      [11.5, D, "active / passive = 그 연결의 첫 SYN 을 누가 보내나 (data 를 누가 보내나가 아님)"]
    ].forEach(function (c) { s += vis(c[0], c[1], txt(380, 26, c[2], 14, C.ink, ' font-weight="700"')); });

    // 두 상자
    s += '<rect x="30" y="50" width="240" height="250" rx="6" fill="' + C.aL + '" fill-opacity="0.45" stroke="' + C.a + '"/>' + txt(150, 72, "Client", 15, C.ink, ' font-weight="700"');
    s += '<rect x="490" y="50" width="240" height="250" rx="6" fill="' + C.gL + '" fill-opacity="0.55" stroke="' + C.g + '"/>' + txt(610, 72, "Server", 15, C.ink, ' font-weight="700"');
    // client port
    s += txt(90, 132, "control port", 11, C.muted) + txt(90, 146, "(any free port)", 10, C.muted);
    s += '<rect x="150" y="116" width="90" height="36" fill="#fff" stroke="#555"/>' + txt(195, 140, "51000", 14, C.ink, ' font-weight="700"');
    s += txt(90, 222, "data port", 11, C.muted) + txt(90, 236, "(any free port)", 10, C.muted);
    s += '<rect x="150" y="206" width="90" height="36" fill="#fff" stroke="#555"/>';
    s += vis(3.5, D, '<rect x="150" y="206" width="90" height="36" fill="' + C.oL + '" stroke="' + C.red + '" stroke-width="2"/>');
    s += txt(195, 230, "52000", 14, C.ink, ' font-weight="700"');
    s += vis(3.5, D, txt(150, 266, "② waits here (passive open)", 12, C.red, ' font-weight="700"'));
    // server port
    s += '<rect x="520" y="116" width="90" height="36" fill="#fff" stroke="#555"/>' + txt(565, 140, "21", 14, C.ink, ' font-weight="700"') + txt(670, 139, "control", 12, C.muted);
    s += '<rect x="520" y="206" width="90" height="36" fill="#fff" stroke="#555"/>' + txt(565, 230, "20", 14, C.ink, ' font-weight="700"') + txt(670, 229, "data", 12, C.muted);

    // ① control connection
    s += '<g opacity="0">' + drawLine(240, 134, 518, C.o, "o", 1.6, 3.0) + show(1.5, D) + '</g>';
    s += vis(1.5, D, txt(380, 110, "① 51000 → 21 (active open)", 12, C.o, ' font-weight="700"'));
    // ③ PORT 메시지 상자가 control 선 아래를 따라 이동
    s += '<g opacity="0"><g><rect x="250" y="146" width="96" height="22" rx="4" fill="#fff" stroke="' + C.o + '"/>' + txt(298, 162, "PORT 52000", 12, C.o, ' font-weight="700"') +
      '<animateTransform attributeName="transform" type="translate" values="0 0;0 0;160 0;160 0" keyTimes="0;' + r4(5.6 / D) + ';' + r4(7.0 / D) + ';1" dur="' + D + 's" fill="freeze"/></g>' + show(5.5, 7.5) + '</g>';
    s += vis(7.5, D, txt(380, 166, "③ PORT command (port 52000) sent here", 12, C.o));
    // ④ data connection (server → client)
    s += '<g opacity="0"><g>' + drawLine(520, 224, 242, C.a, "a", 7.6, 9.0) +
      '<animate attributeName="opacity" values="1;1;0.25;0.25" keyTimes="0;' + r4(11.0 / D) + ';' + r4(11.4 / D) + ';1" dur="' + D + 's" fill="freeze"/></g>' + show(7.5, D) + '</g>';
    s += vis(7.5, D, txt(380, 200, "④ 20 → 52000 (active open) = data connection", 12, C.a, ' font-weight="700"'));
    // 파일 이동
    [9.6, 10.2].forEach(function (t, k) {
      s += '<g opacity="0"><g><rect x="490" y="232" width="26" height="18" rx="2" fill="' + C.gL + '" stroke="' + C.g + '"/>' + txt(503, 245, "file", 9, C.g) +
        '<animateTransform attributeName="transform" type="translate" values="0 0;0 0;-236 0;-236 0" keyTimes="0;' + r4(t / D) + ';' + r4((t + 0.9) / D) + ';1" dur="' + D + 's" fill="freeze"/></g>' + show(t, t + 1.0) + '</g>';
      void k;
    });
    s += vis(11.4, D, txt(380, 262, "파일 끝 → data connection 닫힘", 12, C.muted) + txt(380, 278, "(control 21 은 계속 열림)", 12, C.muted));

    s += txt(380, 330, "control: client 가 연다 (51000 → 21, 세션 내내) · data: server 가 연다 (20 → 52000, 파일마다)", 13, C.ink);
    s += txt(380, 354, "client 의 data port 는 임시 번호라 server 가 모른다 → PORT command 로 알려 준다", 12, C.muted);
    s += '</svg>';
    return s;
  }
};
