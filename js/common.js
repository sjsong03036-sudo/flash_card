function studyProgress(name, cards) {
  const folder = location.pathname.slice(0, location.pathname.lastIndexOf("/") + 1);
  const key = "toeic-speaking:" + folder + name + ":known";
  const oldKey = {
    card: "toss50-known",
    card_part2: "toss-part2-known",
    note: "toss-note-known",
  }[name];
  const known = new Set();
  function warn() {
    if (document.getElementById("storage-warning")) return;
    const message = document.createElement("p");
    message.id = "storage-warning";
    message.setAttribute("role", "status");
    message.textContent = "브라우저 저장소를 사용할 수 없어 암기 기록이 유지되지 않을 수 있어요.";
    document.querySelector("main").append(message);
  }
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify([...known]));
    } catch {
      warn();
    }
  }
  try {
    const current = localStorage.getItem(key);
    const raw = current ?? localStorage.getItem(oldKey) ??
      (name === "card" ? null : localStorage.getItem("k"));
    const value = JSON.parse(raw);
    const entries = current === null && name === "card_part2"
      ? (value && typeof value === "object" && !Array.isArray(value) ? Object.keys(value) : [])
      : (Array.isArray(value) ? value : []);
    const saved = new Set(entries.map(String));
    for (const card of cards) {
      if (saved.has(String(card.id)) || saved.has(card.en)) known.add(card.id);
    }
    if (current === null && known.size) save();
  } catch {
    warn();
  }
  return { known, save };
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
