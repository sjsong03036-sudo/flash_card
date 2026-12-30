function studyProgress(name, cards) {
  const folder = location.pathname.slice(
    0,
    location.pathname.lastIndexOf("/") + 1,
  );
  const key = "toeic-speaking:" + folder + name + ":known";
  const oldKey = {
    card: "toss50-known",
    card_part2: "toss-part2-known",
    note: "toss-note-known",
  }[name];
  const known = new Set(),
    missed = new Set();
  const missedKey = key.replace(/:known$/, ":missed");
  function warn() {
    if (document.getElementById("storage-warning")) return;
    const message = document.createElement("p");
    message.id = "storage-warning";
    message.setAttribute("role", "status");
    message.textContent =
      "브라우저 저장소를 사용할 수 없어 암기 기록이 유지되지 않을 수 있어요.";
    document.querySelector("main").append(message);
  }
  function save() {
    for (const id of known) missed.delete(id);
    try {
      localStorage.setItem(missedKey, JSON.stringify([...missed]));
      localStorage.setItem(key, JSON.stringify([...known]));
    } catch {
      warn();
    }
  }
  try {
    const current = localStorage.getItem(key);
    const previousMisses = JSON.parse(localStorage.getItem(missedKey));
    if (Array.isArray(previousMisses))
      for (const id of previousMisses) missed.add(id);
    if (name === "card_jake" && current === null) {
      const legacy = JSON.parse(localStorage.getItem("jake-toss-v1")) || {};
      for (const card of cards) {
        const status = legacy[card.category + "|" + card.en];
        if (status === 1) known.add(card.id);
        if (status === 0) missed.add(card.id);
      }
      if (known.size || missed.size) save();
      return { known, missed, save };
    }
    const raw =
      current ??
      localStorage.getItem(oldKey) ??
      (name === "card" ? null : localStorage.getItem("k"));
    const value = JSON.parse(raw);
    const entries =
      current === null && name === "card_part2"
        ? value && typeof value === "object" && !Array.isArray(value)
          ? Object.keys(value)
          : []
        : Array.isArray(value)
          ? value
          : [];
    const saved = new Set(entries.map(String));
    for (const card of cards) {
      if (saved.has(String(card.id)) || saved.has(card.en)) known.add(card.id);
    }
    if (current === null && known.size) save();
  } catch {
    warn();
  }
  return { known, missed, save };
}

async function startStudy(name, start) {
  try {
    let cards;
    if (location.protocol === "file:") {
      // Browsers restrict fetch() for local files.
      await new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "data/offline.js";
        script.onload = resolve;
        script.onerror = reject;
        document.head.append(script);
      });
      cards = window.offlineCards[name];
    } else {
      const response = await fetch("data/" + name + ".json");
      if (!response.ok) throw new Error(response.statusText);
      cards = await response.json();
    }
    start(cards, studyProgress(name, cards));
  } catch (error) {
    console.error(error);
    document.getElementById("card").textContent =
      "카드를 불러오지 못했습니다. data 폴더의 파일을 확인해 주세요.";
  }
}

function bindSpeech(current) {
  const button = document.getElementById("say");
  button.onclick = () => {
    const card = current();
    if (!card) return;
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      button.textContent = "음성 미지원";
      return;
    }
    speechSynthesis.cancel();
    const voice = new SpeechSynthesisUtterance(card.en);
    voice.lang = "en-US";
    voice.onerror = (e) => {
      if (!["canceled", "interrupted"].includes(e.error))
        button.textContent = "발음 재시도";
    };
    button.textContent = "발음 듣기";
    speechSynthesis.speak(voice);
  };
}

function renderWeakList(list, cards, complete) {
  list.replaceChildren();
  if (!cards.length) {
    const empty = document.createElement("li");
    empty.textContent = "못 외운 카드가 없어요.";
    list.append(empty);
  }
  for (const card of cards) {
    const row = document.createElement("li");
    row.style.setProperty(
      "--delay",
      Math.min(list.childElementCount, 7) * 35 + "ms",
    );
    const text = document.createElement("div");
    const translation = document.createElement("small");
    const button = document.createElement("button");
    text.textContent = card.en;
    translation.textContent = card.ko;
    text.append(translation);
    button.textContent = "외웠어요";
    button.onclick = () => complete(card);
    row.append(text, button);
    list.append(row);
  }
}

function bindReview(current, scope, known, missed, save, rebuild) {
  bindSpeech(current);
  const panel = document.getElementById("review");
  function refresh() {
    const cards = scope().filter((c) => missed.has(c.id));
    document.getElementById("reviewTitle").textContent =
      "못 외운 목록 (" + cards.length + ")";
    document.getElementById("say").disabled = !current();
    if (panel.open)
      renderWeakList(document.getElementById("reviewList"), cards, (card) => {
        known.add(card.id);
        save();
        rebuild();
      });
  }
  panel.ontoggle = refresh;
  return refresh;
}
