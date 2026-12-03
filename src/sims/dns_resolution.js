// dns_resolution — L18 p.24–27: some.anet.com 이 engineering.mcgraw-hill.com 의 IP 를 찾는 과정
//   recursive (p.25): 각 server 가 다음 server 에 대신 묻고 최종 답을 되돌려 준다 → 메시지 8 개, local server 가 보낸 query 1 개
//   iterative (p.26): 모르는 server 는 다음 server 의 주소만 알려 주고 local server(client 역할)가 직접 묻는다 → 메시지 8 개, local query 3 개
//   cached (p.27): 같은 이름을 TTL 안에 다시 물으면 local server 가 cache 로 답한다(unauthoritative) → 메시지 2 개
window.SIMS = window.SIMS || {};
(function () {
  "use strict";
  // 노드 위치 (슬라이드 p.25–26 배치를 단순화)
  var N = {
    src:  { x: 60,  y: 150, label: "Source", sub: "some.anet.com", col: "#1d65b3", fill: "#dbe8f7" },
    loc:  { x: 190, y: 150, label: "Local server", sub: "dns.anet.com", col: "#1d65b3", fill: "#dbe8f7" },
    root: { x: 330, y: 48,  label: "Root server", sub: "", col: "#d6465f", fill: "#fbe3e7" },
    com:  { x: 450, y: 150, label: ".com server", sub: "TLD", col: "#3b2f4a", fill: "#efe9f6" },
    mh:   { x: 600, y: 150, label: "Local server", sub: "dns.mcgraw-hill.com", col: "#2e9e4f", fill: "#dff3e4" }
  };

  function drawFn(msgs, upto, cacheState) {
    return function () {
      var W = 680, H = 250;
      var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif" font-size="12">';
      s += '<defs><marker id="dnsr_q" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#333"/></marker>';
      s += '<marker id="dnsr_r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#d6465f"/></marker>';
      s += '<marker id="dnsr_cur" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e09a40"/></marker></defs>';
      // 화살표 (끝난 것 + 현재)
      for (var i = 0; i < upto && i < msgs.length; i++) {
        var m = msgs[i], a = N[m.from], b = N[m.to];
        var dx = b.x - a.x, dy = b.y - a.y, len = Math.sqrt(dx * dx + dy * dy) || 1;
        var ox = -dy / len * (m.kind === "q" ? -7 : 7), oy = dx / len * (m.kind === "q" ? -7 : 7);
        var x1 = a.x + dx / len * 42 + ox, y1 = a.y + dy / len * 30 + oy, x2 = b.x - dx / len * 42 + ox, y2 = b.y - dy / len * 30 + oy;
        var cur = i === upto - 1;
        var col = cur ? "#e09a40" : (m.kind === "q" ? "#333" : "#d6465f");
        s += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="' + col + '" stroke-width="' + (cur ? 3 : 1.8) + '" marker-end="url(#dnsr_' + (cur ? "cur" : m.kind) + ')"/>';
        var mx = (x1 + x2) / 2 + ox * 1.6, my = (y1 + y2) / 2 + oy * 1.6 + 4;
        s += '<circle cx="' + mx.toFixed(1) + '" cy="' + (my - 4).toFixed(1) + '" r="8" fill="' + (cur ? "#e09a40" : "#222") + '"/>';
        s += '<text x="' + mx.toFixed(1) + '" y="' + my.toFixed(1) + '" text-anchor="middle" fill="#fff" font-size="10" font-weight="700">' + (i + 1) + '</text>';
      }
      // 노드
      Object.keys(N).forEach(function (k) {
        var n = N[k];
        s += '<rect x="' + (n.x - 50) + '" y="' + (n.y - 20) + '" width="100" height="40" rx="6" fill="' + n.fill + '" stroke="' + n.col + '" stroke-width="1.5"/>';
        s += '<text x="' + n.x + '" y="' + (n.y - 3) + '" text-anchor="middle" font-weight="700" fill="#222">' + n.label + '</text>';
        if (n.sub) s += '<text x="' + n.x + '" y="' + (n.y + 12) + '" text-anchor="middle" font-size="10" fill="#555">' + n.sub + '</text>';
      });
      s += '<rect x="20" y="96" width="250" height="90" rx="8" fill="none" stroke="#e0c341" stroke-dasharray="4 3"/>';
      s += '<text x="26" y="110" font-size="10" fill="#8a7a1c">Anet ISP</text>';
      s += '<rect x="545" y="96" width="125" height="90" rx="8" fill="none" stroke="#e0c341" stroke-dasharray="4 3"/>';
      s += '<text x="551" y="110" font-size="10" fill="#8a7a1c">McGraw-Hill Network</text>';
      s += '<text x="190" y="200" text-anchor="middle" font-size="11" fill="#555">cache: ' + cacheState + '</text>';
      s += '<text x="20" y="232" font-size="11" fill="#555">검정 = query · 빨강 = 답(또는 다음 server 안내) · 주황 = 지금 단계</text>';
      return s + '</svg>';
    };
  }

  SIMS["dns_resolution"] = {
    title: "DNS resolution — recursive vs iterative, 메시지 세기",
    desc: "p.25–27: some.anet.com 이 engineering.mcgraw-hill.com 의 IP 를 찾는다. 같은 8 개 메시지라도 '''누가 다음 server 에 묻는가'''가 다르다. 셋째 옵션은 같은 이름을 TTL 안에 다시 묻는 경우. [[recursive resolution과 iterative resolution]] · [[DNS caching과 TTL]]",
    options: [
      { key: "mode", label: "방식", values: [
        { value: "rec", label: "Recursive (p.25)" },
        { value: "it", label: "Iterative (p.26)" },
        { value: "cache", label: "같은 이름 다시 묻기 — cache hit (p.27)" } ] }
    ],
    build: function (opts) {
      var mode = opts.mode || "rec";
      var msgs;
      if (mode === "rec") {
        msgs = [
          { from: "src", to: "loc", kind: "q", d: "① Source 의 resolver 가 가장 가까운 Local server(dns.anet.com)에 묻는다: engineering.mcgraw-hill.com 의 IP 는?" , ln: 1 },
          { from: "loc", to: "root", kind: "q", d: "② Local server 는 모른다. '''자기가 직접''' Root server 에 묻는다.", ln: 2 },
          { from: "root", to: "com", kind: "q", d: "③ Root server 도 모른다. 이름이 .com 으로 끝나니 '''Root 가 대신''' .com server 에 묻는다.", ln: 2 },
          { from: "com", to: "mh", kind: "q", d: "④ .com server 는 mcgraw-hill.com 을 맡긴(delegate) server 를 안다. '''.com 이 대신''' dns.mcgraw-hill.com 에 묻는다.", ln: 2 },
          { from: "mh", to: "com", kind: "r", d: "⑤ dns.mcgraw-hill.com 이 답을 안다(authoritative). IP 를 .com server 에 돌려준다.", ln: 3 },
          { from: "com", to: "root", kind: "r", d: "⑥ .com server 가 받은 답을 Root 에 돌려준다.", ln: 3 },
          { from: "root", to: "loc", kind: "r", d: "⑦ Root 가 Local server 에 돌려준다. Local server 는 답을 '''cache''' 에 넣은 뒤 답한다.", ln: 3 },
          { from: "loc", to: "src", kind: "r", d: "⑧ Local server 가 최종 IP 를 Source 에 준다. 요청한 길을 그대로 거슬러 왔다.", ln: 4 }
        ];
      } else if (mode === "it") {
        msgs = [
          { from: "src", to: "loc", kind: "q", d: "① Source 의 resolver 가 Local server(dns.anet.com)에 묻는다.", ln: 1 },
          { from: "loc", to: "root", kind: "q", d: "② Local server 가 Root server 에 묻는다.", ln: 2 },
          { from: "root", to: "loc", kind: "r", d: "③ Root 는 대신 묻지 않는다. '''\".com server 에 물어보라\"''' 며 다음 server 의 주소만 돌려준다.", ln: 3 },
          { from: "loc", to: "com", kind: "q", d: "④ Local server 가 '''직접''' .com server 에 묻는다.", ln: 2 },
          { from: "com", to: "loc", kind: "r", d: "⑤ .com server 도 \"dns.mcgraw-hill.com 에 물어보라\" 고 주소만 준다.", ln: 3 },
          { from: "loc", to: "mh", kind: "q", d: "⑥ Local server 가 '''직접''' dns.mcgraw-hill.com 에 묻는다.", ln: 2 },
          { from: "mh", to: "loc", kind: "r", d: "⑦ dns.mcgraw-hill.com 이 IP 를 답한다. Local server 는 cache 에 넣는다.", ln: 4 },
          { from: "loc", to: "src", kind: "r", d: "⑧ Local server 가 Source 에 최종 IP 를 준다.", ln: 5 }
        ];
      } else {
        msgs = [
          { from: "src", to: "loc", kind: "q", d: "① 조금 뒤 Source 가 같은 이름 engineering.mcgraw-hill.com 을 다시 묻는다.", ln: 1 },
          { from: "loc", to: "src", kind: "r", d: "② Local server 의 cache 에 TTL 이 남은 mapping 이 있다. Root 에 가지 않고 바로 답한다. 이 답에는 '''unauthoritative''' 표시가 붙는다.", ln: 2 }
        ];
      }
      var panels;
      if (mode === "rec") panels = [{ id: "P", title: "Recursive (p.25)", lang: "txt", lines: [
        "1. resolver → 가장 가까운 DNS server (local)",
        "2. 모르는 server 는 다음 server 에 '자기가' 묻는다",
        "3. 답은 물어온 길을 거슬러 한 칸씩 돌아온다",
        "4. local → resolver: 최종 답 (resolver 는 한 번만 물음)" ] }];
      else if (mode === "it") panels = [{ id: "P", title: "Iterative (p.26)", lang: "txt", lines: [
        "1. resolver → local server",
        "2. local server(client 역할) → 다음 server 에 query",
        "3. 모르는 server 는 '다음 server 의 주소'만 답한다 (referral)",
        "4. 아는 server(authoritative)가 IP 를 답한다",
        "5. local → resolver: 최종 답" ] }];
      else panels = [{ id: "P", title: "Caching (p.27)", lang: "txt", lines: [
        "1. resolver → local server (같은 이름 다시)",
        "2. cache 에 있고 TTL > 0 → 바로 답 (unauthoritative)",
        "3. TTL 이 0 이 되면 mapping 을 버린다 → 다음엔 처음처럼 다시 찾는다" ] }];

      var vars = [
        { name: "보낸 메시지", group: "세기" }, { name: "query 수", group: "세기" }, { name: "local server 가 보낸 query", group: "세기" },
        { name: "지금 묻는 쪽", group: "상태" }, { name: "답", group: "상태" }, { name: "local cache", group: "상태" }
      ];
      var steps = [];
      var q = 0, lq = 0, cacheStr = mode === "cache" ? "engineering.mcgraw-hill.com (TTL 남음)" : "비어 있음";
      steps.push({ desc: mode === "cache"
          ? "앞에서 한 번 찾은 뒤라 Local server 의 cache 에 engineering.mcgraw-hill.com 의 mapping 이 있다. authoritative server 가 붙인 TTL 이 아직 0 이 아니다."
          : "Source(some.anet.com)의 file transfer client 가 engineering.mcgraw-hill.com 에 접속하려 한다. IP 를 모르니 DNS client(resolver)를 부른다(p.24).",
        pc: { P: null }, vars: { "보낸 메시지": "0", "query 수": "0", "local server 가 보낸 query": "0", "지금 묻는 쪽": "-", "답": "?", "local cache": cacheStr },
        svg: drawFn(msgs, 0, cacheStr) });
      msgs.forEach(function (m, i) {
        if (m.kind === "q") { q++; if (m.from === "loc") lq++; }
        var isLast = i === msgs.length - 1;
        if (mode !== "cache" && m.from === "loc" && m.to === "src") cacheStr = "engineering.mcgraw-hill.com 저장 (TTL 카운트다운)";
        var step = {
          desc: m.d,
          pc: { P: m.ln },
          vars: {
            "보낸 메시지": String(i + 1), "query 수": String(q), "local server 가 보낸 query": String(lq),
            "지금 묻는 쪽": m.kind === "q" ? N[m.from].label + (m.from === "loc" ? " (dns.anet.com)" : "") : "-",
            "답": isLast ? "IP 주소" + (mode === "cache" ? " (unauthoritative)" : "") : (m.kind === "r" && mode === "it" && m.from !== "mh" ? "다음 server 주소" : (m.kind === "r" ? "IP 주소 (전달 중)" : "?")),
            "local cache": cacheStr
          },
          status: { P: isLast ? "done" : "running" },
          svg: drawFn(msgs, i + 1, cacheStr)
        };
        if (isLast) {
          if (mode === "rec") step.note = "메시지 8 개, query 4 개. Local server 가 보낸 query 는 1 개다. 나머지 묻기는 Root 와 .com 이 대신 했다(깊이 우선으로 파고들었다 돌아오는 모양).";
          else if (mode === "it") step.note = "메시지 8 개, query 4 개로 recursive 와 같다. 차이는 Local server 가 query 를 3 번 직접 보냈다는 것이다. Root·.com 은 다음 server 주소만 알려 줬다.";
          else step.note = "메시지 2 개. Root·.com·dns.mcgraw-hill.com 에는 한 번도 가지 않았다. 대신 답이 낡았을 수 있어서 TTL 이 있다.";
        }
        steps.push(step);
      });
      return { panels: panels, vars: vars, steps: steps };
    }
  };
})();
