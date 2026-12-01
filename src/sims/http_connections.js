// http_connections — L17 p.14–16: 그림 N 개짜리 page 를 nonpersistent / persistent 로 받기
//   object = 본문 파일 1 + 그림 N → nonpersistent: TCP 연결·handshake N + 1 번 / persistent: 1 번
//   (보충) RTT 수: request 를 하나씩 보낸다고 가정, 파일 전송 시간 0 → nonpersistent 2(N+1), persistent N+2
//   n=1 은 p.15–16 그림(File + Image) 그대로: 연결 2 vs 1, RTT 4 vs 3
window.SIMS = window.SIMS || {};
(function () {
  "use strict";
  function names(n) {
    var a = ["File (본문 .html)"];
    for (var i = 1; i <= n; i++) a.push("Image " + i);
    return a;
  }
  // 현재까지 진행한 RTT 칸 수(done)를 강조하는 타임라인 그림
  function timeline(n, mode, done, note) {
    return function () {
      var objs = n + 1, W = 620, x0 = 110, w = 490;
      var nonBoxes = [], perBoxes = [];
      for (var i = 0; i < objs; i++) { nonBoxes.push("H"); nonBoxes.push("R"); }
      perBoxes.push("H");
      for (var j = 0; j < objs; j++) perBoxes.push("R");
      var unit = w / nonBoxes.length;
      var s = '<svg viewBox="0 0 ' + W + ' 170" width="' + W + '" xmlns="http://www.w3.org/2000/svg" font-family="sans-serif" font-size="12">';
      s += '<text x="10" y="16" fill="#777" font-size="11">한 칸 = 1 RTT (보충 가정). 회색 H = handshake(SYN → SYN+ACK), 파랑 R = (ACK +) request → response</text>';
      function row(y, label, boxes, active) {
        var r = '<text x="10" y="' + (y + 19) + '" font-weight="700" fill="' + (active ? "#1d65b3" : "#555") + '">' + label + '</text>';
        boxes.forEach(function (b, k) {
          var on = active && k < done;
          var fill = b === "H" ? (on ? "#c9c9c9" : "#f2f2f2") : (on ? "#9cc3ec" : "#eef4fb");
          r += '<rect x="' + (x0 + k * unit) + '" y="' + y + '" width="' + (unit - 2) + '" height="28" fill="' + fill + '" stroke="' + (on ? "#1d65b3" : "#bbb") + '"/>';
          if (unit >= 18) r += '<text x="' + (x0 + k * unit + unit / 2 - 1) + '" y="' + (y + 19) + '" text-anchor="middle" font-size="11" fill="#333">' + b + '</text>';
        });
        r += '<text x="' + (x0 + boxes.length * unit + 4) + '" y="' + (y + 19) + '" font-size="11" fill="#555">' + boxes.length + '</text>';
        return r;
      }
      s += row(30, "nonpersistent", nonBoxes, mode === "non");
      s += row(80, "persistent", perBoxes, mode === "per");
      s += '<text x="10" y="135" font-size="12" fill="#333">연결 수: nonpersistent ' + objs + ' 개 (N + 1) · persistent 1 개</text>';
      if (note) s += '<text x="10" y="156" font-size="12" fill="#d6465f" font-weight="700">' + note + '</text>';
      return s + '</svg>';
    };
  }

  SIMS["http_connections"] = {
    title: "HTTP nonpersistent vs persistent — 그림 N 개 page 의 연결 수 세기",
    desc: "p.14–16: object(본문 1 + 그림 N)마다 TCP 연결을 새로 여는 nonpersistent 와 연결 하나로 다 받는 persistent 를 한 단계씩. RTT 칸 수는 슬라이드 밖 보충(요청을 하나씩 보내고 전송 시간 0 으로 가정). [[nonpersistent와 persistent connection]]",
    options: [
      { key: "mode", label: "방식", values: [
        { value: "non", label: "Nonpersistent (HTTP/1.0 기본)" },
        { value: "per", label: "Persistent (HTTP/1.1 기본)" } ] },
      { key: "n", label: "그림 수 N", values: [
        { value: "1", label: "N = 1 (p.15–16: File + Image)" },
        { value: "3", label: "N = 3" },
        { value: "10", label: "N = 10" } ] }
    ],
    build: function (opts) {
      var mode = opts.mode || "non", n = parseInt(opts.n || "1", 10);
      var objs = names(n), total = n + 1;
      var panels = [
        { id: "P", title: "Nonpersistent (p.15)", lang: "txt", lines: [
          "1. 새 TCP 연결: SYN → SYN+ACK   (handshake, 1 RTT)",
          "2. ACK + request → response: object   (1 RTT)",
          "3. server 가 바로 close",
          "4. 남은 object 가 있으면 1 로 (Every object pays for a new three-way handshake)",
          "5. 끝: 연결 N + 1 개, handshake N + 1 번" ] },
        { id: "Q", title: "Persistent (p.16)", lang: "txt", lines: [
          "1. TCP 연결 한 번: SYN → SYN+ACK   (handshake, 1 RTT)",
          "2. ACK + request(첫 object) → response   (1 RTT)",
          "3. 같은 연결로 request(다음 object) → response   (1 RTT)",
          "4. 다 받으면 client 요청 또는 time-out 에 close",
          "5. 끝: 연결 1 개, handshake 1 번 (One handshake, many objects)" ] }
      ];
      var vars = [
        { name: "그림 N", group: "page" }, { name: "object 수 (N+1)", group: "page" }, { name: "받은 object", group: "page" },
        { name: "TCP 연결", group: "비용" }, { name: "handshake", group: "비용" }, { name: "close", group: "비용" }, { name: "RTT (보충)", group: "비용" }
      ];
      var st = { got: 0, conn: 0, hs: 0, close: 0, rtt: 0 };
      var steps = [];
      function snap(lastObj) {
        return {
          "그림 N": String(n), "object 수 (N+1)": String(total),
          "받은 object": st.got + (lastObj ? " (" + lastObj + ")" : ""),
          "TCP 연결": String(st.conn), "handshake": String(st.hs), "close": String(st.close), "RTT (보충)": String(st.rtt)
        };
      }
      function push(desc, pcLine, lastObj, note) {
        var pc = mode === "non" ? { P: pcLine, Q: null } : { P: null, Q: pcLine };
        var status = mode === "non" ? { P: "running" } : { Q: "running" };
        var step = { desc: desc, pc: pc, vars: snap(lastObj), status: status, svg: timeline(n, mode, st.rtt, null) };
        if (note) step.note = note;
        steps.push(step);
      }
      steps.push({ desc: "page 하나 = 본문 파일 1 개 + 그림 " + n + " 개 = object '''" + total + "''' 개. HTTP 는 TCP 위에서 도니까 request 보다 TCP 연결이 먼저다(p.13).",
        pc: { P: null, Q: null }, vars: snap(""), svg: timeline(n, mode, 0, null) });

      if (mode === "non") {
        objs.forEach(function (o, i) {
          st.conn++; st.hs++; st.rtt++;
          push("연결 " + (i + 1) + ": client 가 SYN, server 가 SYN+ACK. '''" + o + "''' 하나를 받으려고 handshake 를 새로 한다.", 1, "");
          st.got++; st.rtt++;
          push("ACK 에 request 를 실어 보내고(ACK + request) server 가 '''" + o + "''' 를 보낸다.", 2, o);
          st.close++;
          push("server 가 response 직후 연결을 닫는다(After each response, by the server). 지금까지 연결 " + st.conn + " 개." + (i < total - 1 ? " 남은 object 가 있으니 새 연결부터 다시 한다." : ""), 3, o);
        });
        push("끝. object " + total + " 개에 TCP 연결 '''" + st.conn + "''' 개, handshake " + st.hs + " 번. 같은 page 를 persistent 로 받으면 연결 1 개, RTT " + (n + 2) + " 칸이다.", 5, objs[total - 1],
          "N + 1 = " + total + " handshakes. server 는 연결마다 buffer 를 잡는다(p.14 Cost 줄).");
      } else {
        st.conn = 1; st.hs = 1; st.rtt = 1;
        push("연결은 한 번만 연다: SYN → SYN+ACK.", 1, "");
        objs.forEach(function (o, i) {
          st.got++; st.rtt++;
          if (i === 0) push("ACK + request(file) → '''" + o + "'''. 연결은 닫지 않고 열어 둔다.", 2, o);
          else push("같은 연결로 request → '''" + o + "'''. handshake 를 다시 하지 않는다.", 3, o);
        });
        st.close = 1;
        push("모든 object 를 받았다. client 가 닫자고 하거나 time-out 이 되면 server 가 닫는다. close 1 번.", 4, objs[total - 1]);
        push("끝. object " + total + " 개에 TCP 연결 '''1''' 개, handshake 1 번. nonpersistent 였다면 연결 " + total + " 개, RTT " + (2 * total) + " 칸이다.", 5, objs[total - 1],
          "One handshake, many objects. HTTP/1.1 의 기본이다.");
      }
      return { panels: panels, vars: vars, steps: steps };
    }
  };
})();
