startStudy("card_jake", (cards, { known, missed, save }) => {
  const $ = (id) => document.getElementById(id);
  let mode = "all",
    deck = [],
    i = 0,
    flip = false,
    sure = false;
  const inCat = (c) => !$("cat").value || c.category == $("cat").value;
  const weak = () => cards.filter((c) => inCat(c) && missed.has(c.id));
  ["", ...new Set(cards.map((c) => c.category))].forEach((k) =>
    $("cat").add(
      new Option(
        (k || "전체") +
          " (" +
          cards.filter((c) => !k || c.category == k).length +
          ")",
        k,
      ),
    ),
  );
  function build() {
    deck = mode == "weak" ? weak() : cards.filter(inCat);
    i = 0;
    flip = false;
    draw();
  }
  const draw = studyMotion(
    render,
    () => ({
      current: deck[i],
      flipped: flip,
      scope: cards.filter(inCat),
      list: mode === "list",
    }),
    known,
  );
  function render() {
    const w = weak();
    $("weak").textContent = "못 외운 것만 복습 (" + w.length + ")";
    for (const m of ["all", "weak", "list"])
      $(m).setAttribute("aria-pressed", mode == m);
    $("study").hidden = mode == "list";
    $("ul").hidden = mode != "list";
    if (mode === "list") {
      renderWeakList($("ul"), w, (c) => {
        known.add(c.id);
        save();
        draw();
      });
      return;
    }
    const c = deck[i],
      card = $("card");
    ["no", "yes", "say", "prev", "next", "mix"].forEach(
      (k) => ($(k).disabled = !c),
    );
    if (!c) {
      card.textContent =
        mode == "weak" ? "복습할 카드가 없어요." : "카드가 없어요.";
      $("pos").textContent = "";
      return;
    }
    const ko = $("dir").value == "ko",
      total = cards.filter((x) => inCat(x) && known.has(x.id)).length;
    $("pos").textContent =
      i +
      1 +
      " / " +
      deck.length +
      ", 외운 카드 " +
      total +
      (missed.has(c.id)
        ? ", 못 외움 표시됨"
        : known.has(c.id)
          ? ", 외움 표시됨"
          : "");
    card.textContent = "";
    const t = document.createElement("small"),
      q = document.createElement("div"),
      a = document.createElement(flip ? "mark" : "small");
    t.textContent =
      c.category +
      ", " +
      ({ 형: "형용사", 부: "부사", 명: "명사", 동: "동사" }[c.subcategory] ||
        c.subcategory);
    q.textContent = ko ? c.ko : c.en;
    a.textContent = flip ? (ko ? c.en : c.ko) : "눌러서 정답 보기";
    card.append(t, q, a);
  }
  const go = (n) => {
    if (!deck.length) return;
    i = (i + n + deck.length) % deck.length;
    flip = false;
    draw();
  };
  function mark(v) {
    const c = deck[i];
    if (!c) return;
    if (v) known.add(c.id);
    else {
      known.delete(c.id);
      missed.add(c.id);
    }
    save();
    if (mode == "weak" && v) {
      deck.splice(i, 1);
      if (i >= deck.length) i = 0;
      flip = false;
      draw();
    } else go(1);
  }
  $("card").onclick = () => {
    flip = !flip;
    draw();
  };
  $("yes").onclick = () => mark(1);
  $("no").onclick = () => mark(0);
  $("prev").onclick = () => go(-1);
  $("next").onclick = () => go(1);
  $("mix").onclick = () => {
    for (let n = deck.length - 1; n > 0; n--) {
      const r = (Math.random() * (n + 1)) | 0;
      [deck[n], deck[r]] = [deck[r], deck[n]];
    }
    i = 0;
    flip = false;
    draw();
  };
  bindSpeech(() => deck[i]);
  for (const m of ["all", "weak", "list"])
    $(m).onclick = () => {
      mode = m;
      build();
    };
  $("cat").onchange = build;
  $("dir").onchange = () => {
    flip = false;
    draw();
  };
  $("reset").onclick = () => {
    if (!sure) {
      sure = true;
      $("reset").textContent = "한 번 더 누르면 모두 지워집니다";
      return;
    }
    known.clear();
    missed.clear();
    save();
    sure = false;
    $("reset").textContent = "기록 초기화";
    build();
  };
  build();
});
