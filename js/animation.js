// The live card updates synchronously. Only the outgoing visual is a copy.
function studyMotion(render, state, known) {
  const card = document.getElementById("card");
  const stage = document.createElement("div");
  stage.className = "stage";
  card.before(stage);
  stage.append(card);
  card.classList.add("study-face");
  const meter = document.createElement("div");
  meter.className = "meter";
  meter.innerHTML =
    '<div class="meter-track"><div class="meter-fill"></div></div><span></span>';
  document.querySelector("h1").after(meter);
  const fill = meter.querySelector(".meter-fill");
  const label = meter.querySelector("span");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const ease = "cubic-bezier(.2,.8,.24,1)";
  let previous, action;
  const active = new Set();
  function stop() {
    for (const a of active) a.cancel();
    active.clear();
    stage
      .querySelectorAll(".departing,.feedback")
      .forEach((node) => node.remove());
  }
  reduced.addEventListener?.("change", stop);
  function play(target, frames, duration, delay = 0, remove = false) {
    const a = target.animate(frames, {
      duration,
      delay,
      easing: ease,
      fill: remove ? "both" : "backwards",
    });
    active.add(a);
    a.onfinish = () => {
      active.delete(a);
      if (remove) target.remove();
    };
  }
  // Capture the intent before each page's existing handlers update the deck.
  document.addEventListener(
    "click",
    (event) => {
      action = event.target.closest("button")?.id;
    },
    true,
  );
  document.addEventListener(
    "change",
    () => {
      action = "filter";
    },
    true,
  );
  document.addEventListener(
    "keydown",
    (e) => {
      action =
        e.key === "ArrowLeft" ? "prev" : e.key === "ArrowRight" ? "next" : null;
    },
    true,
  );
  return function update() {
    stop();
    const intent = action;
    action = null;
    const { current, flipped, scope, list } = state();
    const total = scope.length;
    const done = scope.reduce((sum, c) => sum + Number(known.has(c.id)), 0);
    const complete = total > 0 && done === total;
    label.textContent = complete
      ? "✓ 모두 외웠어요"
      : "암기 " + done + " / " + total;
    fill.style.transform = "scaleX(" + (total ? done / total : 0) + ")";
    const old = previous;
    previous = { current, flipped, done, complete, list };
    const animate =
      old && !reduced.matches && typeof card.animate === "function";
    const outgoing =
      animate && old.current && !old.list && !list
        ? card.cloneNode(true)
        : null;
    render();
    card.classList.toggle("answer", !!current && flipped);
    card.disabled = !current;
    if (!animate) return;
    const success =
      done > old.done && ["yes", "known", "ok", undefined].includes(intent);
    const retry = old.current && ["no", "again"].includes(intent);
    const finished = complete && !old.complete && success;
    if (finished)
      play(
        meter,
        [
          { transform: "translateY(0)" },
          { transform: "translateY(-7px)", offset: 0.36 },
          { transform: "translateY(2px)", offset: 0.7 },
          { transform: "none" },
        ],
        480,
      );
    if (list) return;
    if (!outgoing) {
      play(card, [{ opacity: 0 }, { opacity: 1 }], 170);
      return;
    }
    outgoing.removeAttribute("id");
    outgoing.classList.add("departing");
    outgoing.setAttribute("aria-hidden", "true");
    outgoing.inert = true;
    stage.append(outgoing);
    if (intent === "card" && current && old.flipped !== flipped) {
      const angle = flipped ? 90 : -90;
      const rotate = (n) => "perspective(900px) rotateY(" + n + "deg)";
      play(
        outgoing,
        [{ transform: rotate(0) }, { transform: rotate(angle) }],
        135,
        0,
        true,
      );
      play(
        card,
        [{ transform: rotate(-angle) }, { transform: rotate(0) }],
        175,
        135,
      );
      return;
    }
    if (success || retry) {
      const chip = document.createElement("span");
      chip.className = "feedback" + (retry ? " retry" : "");
      chip.textContent = retry
        ? "↻ 다시 보기"
        : finished
          ? "✓ 학습 완료!"
          : "✓ 외웠어요";
      stage.append(chip);
      play(
        chip,
        [
          { opacity: 0, transform: "scale(.55)" },
          { opacity: 1, transform: "scale(1.12)", offset: 0.23 },
          { opacity: 1, transform: "scale(1)", offset: 0.72 },
          { opacity: 0, transform: "translateY(-10px)" },
        ],
        finished ? 1250 : 670,
        0,
        true,
      );
      const button = document.getElementById(intent);
      if (success && button)
        play(button, [{ scale: "1" }, { scale: "1.065" }, { scale: "1" }], 250);
    }
    const direction = intent === "prev" ? -1 : 1;
    const slide =
      success || retry || ["prev", "next", "mix", "shuf"].includes(intent);
    const x = slide ? direction * 36 : 0;
    if (retry) {
      play(
        outgoing,
        [0, -6, 5, -4, 3, 0].map((v, i) => ({
          transform: "translateX(" + v + "px)",
          opacity: i === 5 ? 0 : 1,
        })),
        245,
        0,
        true,
      );
    } else {
      play(
        outgoing,
        [{ opacity: 1 }, { opacity: 0, transform: "translateX(" + -x + "px)" }],
        125,
        0,
        true,
      );
    }
    play(
      card,
      [
        { opacity: 0, transform: "translateX(" + x + "px)" },
        { opacity: 1, transform: "none" },
      ],
      190,
      retry ? 185 : 85,
    );
  };
}
