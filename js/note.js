startStudy("note", (cards, { known, missed, save }) => {
  let deck = [],
    i = 0,
    flip = false,
    ko = true,
    hide = false,
    sure = false;
  const $ = (id) => document.getElementById(id);
  const opt = (el, a, all) =>
    el.replaceChildren(
      new Option(all, ""),
      ...a.map((x) => new Option(el.id == "part" ? "파트 " + x : x, x)),
    );
  const inPart = () =>
    cards.filter((c) => !$("part").value || c.part == $("part").value);
  function build() {
    deck = inPart().filter(
      (c) =>
        (!$("sec").value || c.category == $("sec").value) &&
        !(hide && known.has(c.id)),
    );
    i = 0;
    flip = false;
    show();
  }
  const refreshReview = bindReview(
    () => deck[i],
    () =>
      inPart().filter((c) => !$("sec").value || c.category === $("sec").value),
    known,
    missed,
    save,
    build,
  );
  const show = studyMotion(
    render,
    () => ({
      current: deck[i],
      flipped: flip,
      scope: inPart().filter(
        (c) => !$("sec").value || c.category === $("sec").value,
      ),
      list: false,
    }),
    known,
  );
  function render() {
    refreshReview();
    const c = deck[i];
    $("dir").textContent = ko ? "한글 → 영어" : "영어 → 한글";
    $("count").textContent =
      (deck.length ? i + 1 : 0) +
      " / " +
      deck.length +
      "장, 외운 카드 " +
      known.size +
      "장";
    const b = $("card");
    b.replaceChildren();
    if (!c) {
      b.textContent =
        "남은 카드가 없어요. 다른 주제를 고르거나 “외운 카드 빼기”를 끄세요.";
      return;
    }
    const s = document.createElement("small");
    s.textContent =
      "파트 " +
      c.part +
      ", " +
      c.category +
      (known.has(c.id) ? " (외움)" : "") +
      (flip ? "" : ", 눌러서 뒤집기");
    b.append(s, ko != flip ? c.ko : c.en);
    $("ok").textContent = known.has(c.id) ? "외움 취소" : "외웠어요";
  }
  function go(n) {
    if (deck.length) {
      i = (i + n + deck.length) % deck.length;
      flip = false;
      show();
    }
  }
  opt($("part"), [...new Set(cards.map((c) => c.part))], "전체 파트");
  const secs = () =>
    opt($("sec"), [...new Set(inPart().map((c) => c.category))], "전체 주제");
  $("part").onchange = () => {
    secs();
    build();
  };
  $("sec").onchange = build;
  $("card").onclick = () => {
    flip = !flip;
    show();
  };
  $("prev").onclick = () => go(-1);
  $("next").onclick = () => go(1);
  $("dir").onclick = () => {
    ko = !ko;
    flip = false;
    show();
  };
  $("mix").onclick = () => {
    for (let j = deck.length - 1; j > 0; j--) {
      const r = (Math.random() * (j + 1)) | 0;
      [deck[j], deck[r]] = [deck[r], deck[j]];
    }
    i = 0;
    flip = false;
    show();
  };
  $("hide").onclick = (e) => {
    hide = !hide;
    e.target.setAttribute("aria-pressed", hide);
    build();
  };
  $("again").onclick = () => {
    if (!deck[i]) return;
    known.delete(deck[i].id);
    missed.add(deck[i].id);
    save();
    go(1);
  };
  $("ok").onclick = () => {
    const c = deck[i];
    if (!c) return;
    if (known.has(c.id)) {
      known.delete(c.id);
      save();
      show();
      return;
    }
    known.add(c.id);
    save();
    if (hide) {
      deck.splice(i, 1);
      i = i % deck.length || 0;
      flip = false;
      show();
    } else go(1);
  };
  $("reset").onclick = (e) => {
    if (!sure) {
      sure = true;
      e.target.textContent = "한 번 더 누르면 지워져요";
      return;
    }
    sure = false;
    e.target.textContent = "외운 표시 모두 지우기";
    known.clear();
    missed.clear();
    save();
    build();
  };
  document.onkeydown = (e) => {
    if (e.key == "ArrowRight") go(1);
    if (e.key == "ArrowLeft") go(-1);
  };
  secs();
  build();
});
