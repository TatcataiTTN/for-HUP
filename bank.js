(() => {
  const KEY = "hup-bank-v1";
  let done = {};
  try { done = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { done = {}; }
  const $ = id => document.getElementById(id);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (e) {} };
  const want = new URLSearchParams(location.search).get("mon");
  if (want && NAMES[want]) $("f-mon").value = want;

  function render() {
    const mon = $("f-mon").value, loai = $("f-loai").value, st = $("f-st").value;
    const rows = BANK.filter(b => (!mon || b.mon === mon) && (!loai || b.loai === loai) &&
      (!st || (done[b.id] || "none") === st));
    const ok = BANK.filter(b => done[b.id] === "ok").length;
    $("count").textContent = `${rows.length} mục đang hiện · đã tự chấm đúng ${ok}/${BANK.length}`;
    $("list").replaceChildren(...rows.map(b => {
      const d = document.createElement("article");
      d.className = "q " + (done[b.id] || "");
      const tally = () => { $("count").textContent = `${rows.length} mục đang hiện · đã đúng ${BANK.filter(q => done[q.id] === "ok").length}/${BANK.length}`; };
      if (b.o) {
        d.innerHTML = `<small>${NAMES[b.mon]} · ${b.loai} ${b.so} · AI soạn, cần đối chiếu</small>
          <a href="${b.mon}.html#bai-hoc">Mở bài học</a>${b.q}<div class="opts"></div><div class="why" hidden aria-live="polite"></div>`;
        const box = d.querySelector(".opts"), why = d.querySelector(".why");
        const btns = b.o.map((text, i) => {
          const x = document.createElement("button"); x.type = "button"; x.innerHTML = text;
          x.onclick = () => {
            const right = i === b.d; done[b.id] = right ? "ok" : "no"; save(); d.className = "q " + done[b.id];
            btns.forEach((y, j) => { y.disabled = true; y.className = j === b.d ? "right" : j === i ? "wrong" : ""; });
            why.innerHTML = `<p><b>${right ? "Đúng." : "Chưa đúng."}</b></p>${b.a}<button type="button">Làm lại câu này</button>`;
            why.hidden = false;
            why.querySelector("button").onclick = () => {
              delete done[b.id]; save(); d.className = "q "; why.hidden = true;
              btns.forEach(y => { y.disabled = false; y.className = ""; }); tally();
            };
            tally();
          };
          box.append(x); return x;
        });
        return d;
      }
      d.innerHTML = `<small>${NAMES[b.mon]} · ${b.loai} ${b.so} · ${b.nguon ? "Bổ sung (AI soạn thêm, cần đối chiếu)" : "Câu gốc (do AI soạn trước, đối chiếu lại)"}</small>
        <a href="${b.mon}.html#bai-hoc">Mở bài học</a>
        ${b.q}<details><summary>Xem đáp án</summary>${b.a}
        <button data-v="ok">Tôi trả lời đúng</button> <button data-v="no">Cần ôn lại</button></details>`;
      d.querySelectorAll("button").forEach(x => x.onclick = () => {
        done[b.id] = x.dataset.v; save(); d.className = "q " + x.dataset.v;
        const n = BANK.filter(q => done[q.id] === "ok").length;
        $("count").textContent = `${rows.length} mục đang hiện · đã tự chấm đúng ${n}/${BANK.length}`;
      });
      return d;
    }));
  }
  ["f-mon", "f-loai", "f-st"].forEach(i => $(i).onchange = render);
  $("reset").onclick = () => { done = {}; save(); render(); };
  render();
})();
