startStudy("card_part2", (cards, { known, missed, save }) => {
  const $ = (i) => document.getElementById(i);
  let deck = [],
    i = 0,
    back = false,
    ko = true;
  const categories = [...new Set(cards.map((c) => c.category))];
  $("sec").add(new Option("전체", ""));
  categories.forEach((category) =>
    $("sec").add(new Option(category, category)),
  );
  function selected() {
    return cards.filter(
      (c) => !$("sec").value || c.category === $("sec").value,
    );
  }
  function load() {
    deck = selected().filter((c) => !known.has(c.id));
    i = 0;
    back = false;
    draw();
  }
  const refreshReview = bindReview(
    () => deck[i],
    selected,
    known,
    missed,
    save,
    load,
  );
  const draw = studyMotion(
    render,
    () => ({ current: deck[i], flipped: back, scope: selected(), list: false }),
    known,
  );
  function render() {
    refreshReview();
    $("dir").textContent = ko ? "한글 → 영어" : "영어 → 한글";
    const c = deck[i],
      el = $("card");
    el.textContent = c ? (ko != back ? c.ko : c.en) : "이 주제는 다 외웠어요";
    if (c) {
      const s = document.createElement("small");
      s.textContent = back ? "눌러서 앞면 보기" : "눌러서 정답 보기";
      el.append(s);
    }
    $("stat").textContent = c
      ? `${i + 1} / ${deck.length}장 남음`
      : "외운 표시를 지우면 다시 볼 수 있어요.";
  }
  function go(d) {
    if (deck.length) i = (i + d + deck.length) % deck.length;
    back = false;
    draw();
  }
  $("card").onclick = () => {
    back = !back;
    draw();
  };
  $("prev").onclick = () => go(-1);
  $("next").onclick = () => go(1);
  $("again").onclick = () => {
    if (!deck[i]) return;
    missed.add(deck[i].id);
    save();
    go(1);
  };
  $("ok").onclick = () => {
    if (!deck.length) return;
    known.add(deck[i].id);
    save();
    deck.splice(i, 1);
    if (i >= deck.length) i = 0;
    back = false;
    draw();
  };
  $("shuf").onclick = () => {
    for (let a = deck.length - 1; a > 0; a--) {
      const b = (Math.random() * (a + 1)) | 0;
      [deck[a], deck[b]] = [deck[b], deck[a]];
    }
    i = 0;
    back = false;
    draw();
  };
  $("reset").onclick = () => {
    selected().forEach((c) => {
      known.delete(c.id);
      missed.delete(c.id);
    });
    save();
    load();
  };
  $("dir").onclick = () => {
    ko = !ko;
    back = false;
    draw();
  };
  $("sec").onchange = load;
  load();
});
