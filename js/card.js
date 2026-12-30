startStudy("card", (cards, { known, missed, save }) => {
  const cats = [...new Set(cards.map((c) => c.category))];
  const $ = (id) => document.getElementById(id);
  let deck = [],
    i = 0,
    flip = false,
    en = false,
    only = false;
  $("cat").add(new Option(`전체 ${cards.length}문장`, ""));
  cats.forEach((c) => $("cat").add(new Option(c, c)));
  function build() {
    deck = cards.filter(
      (c) =>
        (!$("cat").value || c.category === $("cat").value) &&
        (!only || !known.has(c.id)),
    );
    i = 0;
    flip = false;
    show();
  }
  const refreshReview = bindReview(
    () => deck[i],
    () => cards.filter((c) => !$("cat").value || c.category === $("cat").value),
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
      scope: cards.filter(
        (c) => !$("cat").value || c.category === $("cat").value,
      ),
      list: false,
    }),
    known,
  );
  function render() {
    refreshReview();
    const c = deck[i],
      el = $("card");
    el.classList.toggle("flip", flip);
    el.textContent = "";
    if (!c) {
      el.textContent =
        "여기 카드는 모두 외웠어요. ‘못 외운 것만’을 끄면 다시 볼 수 있어요.";
      $("count").textContent = `외운 문장 ${known.size} / ${cards.length}`;
      return;
    }
    const s = document.createElement("small");
    s.textContent = `${c.id}번, ${c.category}${known.has(c.id) ? " (외움)" : ""}`;
    el.append(s, flip !== en ? c.en : c.ko);
    $("count").textContent =
      `${i + 1} / ${deck.length}장, 외운 문장 ${known.size} / ${cards.length}`;
  }
  function move(d) {
    if (!deck.length) return;
    i = (i + d + deck.length) % deck.length;
    flip = false;
    show();
  }
  function mark(ok) {
    const c = deck[i];
    if (!c) return;
    if (ok) known.add(c.id);
    else {
      known.delete(c.id);
      missed.add(c.id);
    }
    save();
    if (only && ok) {
      deck.splice(i, 1);
      if (i >= deck.length) i = 0;
      flip = false;
      show();
    } else move(1);
  }
  $("card").onclick = () => {
    flip = !flip;
    show();
  };
  $("next").onclick = () => move(1);
  $("prev").onclick = () => move(-1);
  $("known").onclick = () => mark(true);
  $("again").onclick = () => mark(false);
  $("cat").onchange = build;
  $("shuf").onclick = () => {
    for (let a = deck.length - 1; a > 0; a--) {
      const b = (Math.random() * (a + 1)) | 0;
      [deck[a], deck[b]] = [deck[b], deck[a]];
    }
    i = 0;
    flip = false;
    show();
  };
  $("dir").onclick = () => {
    en = !en;
    $("dir").setAttribute("aria-pressed", en);
    flip = false;
    show();
  };
  $("only").onclick = () => {
    only = !only;
    $("only").setAttribute("aria-pressed", only);
    build();
  };
  let armed = false;
  $("reset").onclick = () => {
    if (!armed) {
      armed = true;
      $("reset").textContent = "한 번 더 누르면 지워져요";
      return;
    }
    armed = false;
    $("reset").textContent = "외운 기록 지우기";
    known.clear();
    missed.clear();
    save();
    build();
  };
  addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") move(1);
    if (e.key === "ArrowLeft") move(-1);
  });
  build();
});
