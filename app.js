const RANKS = [
  { name: "皇后", cap: 1, high: true },
  { name: "皇贵妃", cap: 1, high: true },
  { name: "贵妃", cap: 2, high: true },
  { name: "妃", cap: 4, high: true },
  { name: "贵嫔", cap: 6, high: true },
  { name: "嫔", cap: 8, high: true },
  { name: "贵人", cap: Infinity, high: false },
  { name: "才人", cap: Infinity, high: false },
  { name: "美人", cap: Infinity, high: false },
  { name: "良人", cap: Infinity, high: false },
];

const HIGH_RANKS = RANKS.filter((rank) => rank.high);
const LOW_RANKS = RANKS.filter((rank) => !rank.high);
const SAVE_KEY = "harem-career-mobile-save-v3";
const PRINCE_TITLES = ["未封", "亲王", "郡王", "贝勒", "贝子", "镇国公", "辅国公"];
const PRINCESS_TITLES = ["未封", "固伦公主", "和硕公主", "县主", "乡君"];
const CHILD_EVENTS = ["成年开府", "参政", "出征", "婚配", "夺嫡", "获罪", "降爵", "复爵", "圈禁", "夭折", "病逝"];

const palette = [
  ["#8c2630", "#c58a2b"],
  ["#247768", "#d49b62"],
  ["#426a98", "#9d4f43"],
  ["#6d4a8e", "#c58a2b"],
  ["#8e5a2d", "#3f7f82"],
  ["#b44339", "#415d83"],
];

const names = {
  family: ["沈", "陆", "苏", "谢", "顾", "宁", "温", "周", "崔", "姜", "叶", "傅", "萧", "柳", "尹", "秦"],
  girl: ["清梧", "明珠", "含章", "令仪", "云屏", "若兰", "知微", "映雪", "佩蘅", "绾心", "玉衡", "朝颜", "静姝", "兰因"],
  boy: ["承曜", "承煦", "承璟", "承砚", "承泽", "承熙", "承钧", "承宣"],
  princess: ["令月", "昭宁", "明徽", "柔嘉", "宜安", "静和", "长乐", "清河"],
  titles: ["昭", "令", "宸", "端", "懿", "淑", "贤", "宁", "华", "敏", "惠", "容"],
};

let state = loadGame();

const els = {
  dynastyName: document.querySelector("#dynastyName"),
  pageTitle: document.querySelector("#pageTitle"),
  eraText: document.querySelector("#eraText"),
  seatCount: document.querySelector("#seatCount"),
  lowerCount: document.querySelector("#lowerCount"),
  seatBoard: document.querySelector("#seatBoard"),
  lowerList: document.querySelector("#lowerList"),
  peopleList: document.querySelector("#peopleList"),
  activeCount: document.querySelector("#activeCount"),
  coldCount: document.querySelector("#coldCount"),
  deadCount: document.querySelector("#deadCount"),
  coldList: document.querySelector("#coldList"),
  deadList: document.querySelector("#deadList"),
  childCount: document.querySelector("#childCount"),
  childrenList: document.querySelector("#childrenList"),
  timeline: document.querySelector("#timeline"),
  nextYearBtn: document.querySelector("#nextYearBtn"),
  resetBtn: document.querySelector("#resetBtn"),
  renameBtn: document.querySelector("#renameBtn"),
  modalBackdrop: document.querySelector("#modalBackdrop"),
  modalTitle: document.querySelector("#modalTitle"),
  modalBody: document.querySelector("#modalBody"),
  modalClose: document.querySelector("#modalClose"),
  toast: document.querySelector("#toast"),
};

function defaultGame() {
  return {
    dynasty: "景熙王朝",
    era: "景熙",
    year: 1,
    nextId: 1,
    nextChildId: 1,
    nextLogId: 1,
    people: [],
    children: [],
    chronicle: [],
  };
}

function loadGame() {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (saved && Array.isArray(saved.people) && Array.isArray(saved.children)) {
      return migrateGame(saved);
    }
  } catch (error) {
    localStorage.removeItem(SAVE_KEY);
  }
  return defaultGame();
}

function migrateGame(game) {
  game.nextLogId ??= (game.chronicle?.length || 0) + 1;
  game.people.forEach((person) => {
    person.history ??= [];
    person.origin ??= "当朝新人";
    person.channel ??= "年度选秀";
    person.status ??= "active";
    person.joined ??= game.year || 1;
    person.queenYear ??= person.rank === "皇后" ? person.joined : "";
    person.formerQueenType ??= "";
    person.posthumous ??= "";
    person.deathYear ??= "";
    person.coldYear ??= "";
  });
  game.children.forEach((child) => {
    child.title ??= "未封";
    child.status ??= "在世";
    child.history ??= [];
  });
  game.chronicle ??= [];
  return game;
}

function saveGame() {
  localStorage.setItem(SAVE_KEY, JSON.stringify(state));
}

function addPerson(target, data) {
  const person = {
    id: target.nextId++,
    name: data.name,
    title: data.title || "",
    rank: data.rank || "良人",
    origin: data.origin || "当朝新人",
    channel: data.channel || "年度选秀",
    status: data.status || "active",
    joined: data.joined ?? target.year,
    queenType: data.queenType || "",
    formerQueenType: data.formerQueenType || "",
    queenYear: data.queenYear || "",
    posthumous: data.posthumous || "",
    deathYear: data.deathYear || "",
    deathReason: data.deathReason || "",
    coldYear: data.coldYear || "",
    history: data.history ? [...data.history] : [],
  };
  if (person.rank === "皇后" && !person.queenType) {
    person.queenType = hasYuanQueen(target) ? "继后" : "元后";
    person.queenYear = data.joined ?? target.year;
  }
  person.history.push(`${yearName(target, person.joined)} 入宫，列${person.rank}`);
  target.people.push(person);
  return person;
}

function addChild(target, data) {
  const child = {
    id: target.nextChildId++,
    name: data.name,
    gender: data.gender,
    motherId: data.motherId,
    born: data.born ?? target.year,
    label: data.label,
    title: data.title || "未封",
    heir: Boolean(data.heir),
    status: data.status || "在世",
    history: data.history ? [...data.history] : [],
  };
  target.children.push(child);
  return child;
}

function record(target, text, year = target.year) {
  target.chronicle.unshift({
    id: target.nextLogId++,
    year: Number(year) || target.year,
    text,
  });
}

function yearName(target = state, year = target.year) {
  return `${target.era}${year}年`;
}

function activePeople() {
  return state.people.filter((person) => person.status === "active");
}

function coldPeople() {
  return state.people.filter((person) => person.status === "cold");
}

function deadPeople() {
  return state.people.filter((person) => person.status === "dead");
}

function activeQueen(target = state) {
  return target.people.find((person) => person.status === "active" && person.rank === "皇后");
}

function hasYuanQueen(target = state) {
  return target.people.some((person) => person.queenType === "元后" || person.formerQueenType === "元后");
}

function rankMeta(rankName) {
  return RANKS.find((rank) => rank.name === rankName);
}

function rankIndex(rankName) {
  return RANKS.findIndex((rank) => rank.name === rankName);
}

function rankOccupants(rankName) {
  return activePeople().filter((person) => person.rank === rankName);
}

function canBecomeQueen(person) {
  if (activeQueen() && activeQueen().id !== person.id) return false;
  if (!hasYuanQueen()) return true;
  return ["皇贵妃", "贵妃", "妃"].includes(person.rank);
}

function canUseRank(rankName, currentPerson = null) {
  const rank = rankMeta(rankName);
  if (!rank.high) return true;
  if (rankName === "皇后") {
    return !activeQueen() || activeQueen().id === currentPerson?.id;
  }
  const count = rankOccupants(rankName).filter((person) => person.id !== currentPerson?.id).length;
  return count < rank.cap;
}

function consortName(person) {
  if (!person) return "无";
  if (person.rank === "皇后") {
    return `${person.name}皇后`;
  }
  return person.title ? `${person.title}${person.rank} ${person.name}` : `${person.rank} ${person.name}`;
}

function palaceName(person) {
  if (!person) return "空缺";
  if (person.rank === "皇后" || person.rank === "皇贵妃") {
    return `${person.name.slice(0, 1)}${person.rank}`;
  }
  return person.title ? `${person.title}${person.rank}` : `未赐封号·${person.rank}`;
}

function shortName(person) {
  return person?.name?.slice(-2) || "空";
}

function avatarStyle(entity) {
  const colors = palette[(entity.id || 0) % palette.length];
  return `--avatar-a:${colors[0]};--avatar-b:${colors[1]}`;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);
}

function option(value, selected = false) {
  return `<option value="${esc(value)}"${selected ? " selected" : ""}>${esc(value)}</option>`;
}

function render() {
  renderChrome();
  renderPalace();
  renderPeople();
  renderChildren();
  renderChronicle();
  saveGame();
}

function renderChrome() {
  els.dynastyName.textContent = state.dynasty;
  els.eraText.textContent = yearName();
}

function renderPalace() {
  const highTotal = HIGH_RANKS.reduce((sum, rank) => sum + rank.cap, 0);
  const highUsed = HIGH_RANKS.reduce((sum, rank) => sum + rankOccupants(rank.name).length, 0);
  els.seatCount.textContent = `${highUsed}/${highTotal}`;
  els.seatBoard.innerHTML = "";

  HIGH_RANKS.forEach((rank) => {
    const block = document.createElement("section");
    block.className = "rank-block";
    const occupants = rankOccupants(rank.name);
    block.innerHTML = `<div class="rank-title"><span>${rank.name}</span><span>${occupants.length}/${rank.cap}</span></div>`;
    const grid = document.createElement("div");
    grid.className = `slot-grid cols-${rank.cap}`;
    for (let i = 0; i < rank.cap; i += 1) {
      grid.append(renderSeatCard(rank, occupants[i], i));
    }
    block.append(grid);
    els.seatBoard.append(block);
  });

  const lows = activePeople().filter((person) => LOW_RANKS.some((rank) => rank.name === person.rank));
  els.lowerCount.textContent = `${lows.length}人`;
  els.lowerList.innerHTML = "";
  LOW_RANKS.forEach((rank) => {
    const occupants = lows.filter((person) => person.rank === rank.name);
    const block = document.createElement("section");
    block.className = "rank-block";
    block.innerHTML = `<div class="rank-title"><span>${rank.name}</span><span>${occupants.length}人</span></div>`;
    const list = document.createElement("div");
    list.className = "lower-rank-list";
    if (occupants.length) {
      occupants.forEach((person) => list.append(renderPillPerson(person)));
    } else {
      list.innerHTML = `<div class="empty-state">${rank.name}暂无在册</div>`;
    }
    block.append(list);
    els.lowerList.append(block);
  });
}

function renderSeatCard(rank, person, index) {
  const card = document.createElement("article");
  if (!person) {
    card.className = "seat-card empty";
    card.innerHTML = `
      <div class="portrait" style="--avatar-a:#c8b9a5;--avatar-b:#8e8074">空</div>
      <div class="seat-info">
        <strong>空缺·待册封</strong>
        <small>${rank.name}${rank.cap > 1 ? ` ${index + 1}席` : "独席"}</small>
      </div>
    `;
    return card;
  }

  card.className = "seat-card";
  card.innerHTML = `
    <div class="portrait" style="${avatarStyle(person)}">${esc(shortName(person))}</div>
    <div class="seat-info">
      <strong>${esc(palaceName(person))}</strong>
      <small>${esc(person.origin)} · ${esc(person.channel)}</small>
    </div>
    <span class="seat-badge">${esc(person.queenType || person.channel)}</span>
  `;
  card.addEventListener("click", () => openPersonSheet(person.id));
  return card;
}

function renderPillPerson(person) {
  const pill = document.createElement("article");
  pill.className = "pill-person";
  pill.innerHTML = `
    <div class="portrait" style="${avatarStyle(person)}">${esc(shortName(person))}</div>
    <div>
      <span>${esc(palaceName(person))}</span>
      <small>${esc(person.origin)} · ${esc(person.channel)}</small>
    </div>
  `;
  pill.addEventListener("click", () => openPersonSheet(person.id));
  return pill;
}

function renderPeople() {
  const active = activePeople().sort((a, b) => rankIndex(a.rank) - rankIndex(b.rank) || a.id - b.id);
  els.activeCount.textContent = `${active.length}人`;
  els.peopleList.innerHTML = active.length ? "" : `<div class="empty-state">暂无在位嫔妃</div>`;
  active.forEach((person) => els.peopleList.append(renderPersonCard(person)));

  const cold = coldPeople();
  els.coldCount.textContent = `${cold.length}人`;
  els.coldList.innerHTML = cold.length ? "" : `<div class="empty-state">冷宫暂无人</div>`;
  cold.forEach((person) => els.coldList.append(renderPersonCard(person)));

  const dead = deadPeople();
  els.deadCount.textContent = `${dead.length}人`;
  els.deadList.innerHTML = dead.length ? "" : `<div class="empty-state">已故档暂无人</div>`;
  dead.forEach((person) => els.deadList.append(renderPersonCard(person)));
}

function renderPersonCard(person) {
  const card = document.createElement("article");
  card.className = "person-card";
  const queenLabel = person.queenType || person.formerQueenType;
  const statusDetail = person.status === "dead"
    ? `${yearName(state, person.deathYear || state.year)}薨逝`
    : person.status === "cold"
      ? `${yearName(state, person.coldYear || state.year)}入冷宫`
      : person.channel;
  card.innerHTML = `
    <div class="portrait" style="${avatarStyle(person)}">${esc(shortName(person))}</div>
    <div class="person-main">
      <strong>${esc(consortName(person))}</strong>
      <small>${esc(person.origin)} · ${esc(statusDetail)}</small>
      <div class="tag-row">
        <span class="tag red">${esc(statusName(person.status))}</span>
        <span class="tag jade">${esc(person.rank)}</span>
        <span class="tag">${esc(person.origin)}</span>
        ${queenLabel ? `<span class="tag jade">${esc(queenLabel)}</span>` : ""}
        ${person.posthumous ? `<span class="tag red">追封${esc(person.posthumous)}</span>` : ""}
      </div>
    </div>
  `;
  card.addEventListener("click", () => openPersonSheet(person.id));
  return card;
}

function renderChildren() {
  const children = [...state.children].sort((a, b) => a.born - b.born || a.id - b.id);
  els.childCount.textContent = `${children.length}人`;
  els.childrenList.innerHTML = children.length ? "" : `<div class="empty-state">玉牒暂无子嗣</div>`;
  children.forEach((child) => els.childrenList.append(renderChildCard(child)));
}

function renderChildCard(child) {
  const mother = state.people.find((person) => person.id === child.motherId);
  const card = document.createElement("article");
  card.className = "child-card";
  card.innerHTML = `
    <div class="portrait" style="${avatarStyle(child)}">${esc(child.name.slice(-2))}</div>
    <div class="child-main">
      <strong>${child.heir ? "皇太子 " : ""}${esc(child.name)}</strong>
      <small>${esc(child.gender)} · 生母 ${esc(mother ? consortName(mother) : "失考")}</small>
      <div class="tag-row">
        <span class="tag red">${esc(child.label)}</span>
        <span class="tag jade">${esc(child.title)}</span>
        <span class="tag">${esc(yearName(state, child.born))}生</span>
        <span class="tag">${esc(child.status)}</span>
      </div>
    </div>
  `;
  card.addEventListener("click", () => openChildSheet(child.id));
  return card;
}

function renderChronicle() {
  els.timeline.innerHTML = "";
  [...state.chronicle]
    .sort((a, b) => b.year - a.year || b.id - a.id)
    .forEach((item) => {
      const row = document.createElement("article");
      row.className = "timeline-item";
      row.innerHTML = `
        <time>${esc(state.era)}${esc(item.year)}</time>
        <p>${esc(item.text)}</p>
        <button class="icon-btn timeline-delete" data-log="${item.id}" aria-label="删除大事">×</button>
      `;
      els.timeline.append(row);
    });
  els.timeline.querySelectorAll("[data-log]").forEach((button) => {
    button.addEventListener("click", () => {
      state.chronicle = state.chronicle.filter((item) => String(item.id) !== String(button.dataset.log));
      render();
    });
  });
}

function openPersonSheet(id) {
  const person = state.people.find((item) => item.id === id);
  if (!person) return;
  const childRows = state.children
    .filter((child) => child.motherId === person.id)
    .map((child) => `<span class="tag jade">${esc(child.name)} · ${esc(child.label)}</span>`)
    .join("");
  const history = person.history.map((line) => `<p>${esc(line)}</p>`).join("");
  const queenLabel = person.queenType || person.formerQueenType;
  showModal(consortName(person), `
    <div class="person-card">
      <div class="portrait" style="${avatarStyle(person)}">${esc(shortName(person))}</div>
      <div class="person-main">
        <strong>${esc(person.origin)}</strong>
        <small>${esc(person.channel)}</small>
        <div class="tag-row">
          <span class="tag red">${esc(statusName(person.status))}</span>
          <span class="tag jade">${esc(person.rank)}</span>
          ${queenLabel ? `<span class="tag jade">${esc(queenLabel)}</span>` : ""}
          ${person.posthumous ? `<span class="tag red">追封${esc(person.posthumous)}</span>` : ""}
        </div>
      </div>
    </div>
    <div class="tag-row">${childRows || '<span class="tag">无子嗣</span>'}</div>
    <div class="archive-box" open><summary>编年履历</summary><div>${history}</div></div>
    <button class="form-btn danger" id="deletePersonBtn">删除此人</button>
  `);
  document.querySelector("#deletePersonBtn").addEventListener("click", () => confirmDeletePerson(person.id));
}

function openChildSheet(id) {
  const child = state.children.find((item) => item.id === id);
  if (!child) return;
  const mother = state.people.find((person) => person.id === child.motherId);
  const history = child.history.map((line) => `<p>${esc(line)}</p>`).join("");
  showModal(child.name, `
    <div class="child-card">
      <div class="portrait" style="${avatarStyle(child)}">${esc(child.name.slice(-2))}</div>
      <div class="child-main">
        <strong>${child.heir ? "皇太子 " : ""}${esc(child.name)}</strong>
        <small>${esc(child.gender)} · ${esc(yearName(state, child.born))}生</small>
        <div class="tag-row">
          <span class="tag red">${esc(child.label)}</span>
          <span class="tag jade">${esc(child.title)}</span>
          <span class="tag">生母 ${esc(mother ? consortName(mother) : "失考")}</span>
          <span class="tag">${esc(child.status)}</span>
        </div>
      </div>
    </div>
    <div class="archive-box" open><summary>人生履历</summary><div>${history || "<p>暂无专属履历</p>"}</div></div>
    <button class="form-btn danger" id="deleteChildBtn">删除此子嗣</button>
  `);
  document.querySelector("#deleteChildBtn").addEventListener("click", () => confirmDeleteChild(child.id));
}

function statusName(status) {
  return {
    active: "在世在位",
    cold: "冷宫废妃",
    dead: "已故薨逝",
  }[status] || status;
}

function showModal(title, html) {
  els.modalTitle.textContent = title;
  els.modalBody.innerHTML = html;
  els.modalBackdrop.hidden = false;
}

function closeModal() {
  els.modalBackdrop.hidden = true;
}

function confirmDeletePerson(id) {
  const person = state.people.find((item) => item.id === id);
  if (!person) return;
  showModal("删除嫔妃", `
    <div class="empty-state">确定删除 ${esc(person.name)}？相关子嗣会保留，生母显示为失考。</div>
    <button class="form-btn danger" id="confirmDeletePerson">删除</button>
  `);
  document.querySelector("#confirmDeletePerson").addEventListener("click", () => {
    state.people = state.people.filter((item) => item.id !== id);
    closeModal();
    render();
  });
}

function confirmDeleteChild(id) {
  const child = state.children.find((item) => item.id === id);
  if (!child) return;
  showModal("删除子嗣", `
    <div class="empty-state">确定删除 ${esc(child.name)}？</div>
    <button class="form-btn danger" id="confirmDeleteChild">删除</button>
  `);
  document.querySelector("#confirmDeleteChild").addEventListener("click", () => {
    state.children = state.children.filter((item) => item.id !== id);
    closeModal();
    render();
  });
}

function toast(message) {
  els.toast.textContent = message;
  els.toast.classList.add("is-visible");
  window.clearTimeout(toast.timer);
  toast.timer = window.setTimeout(() => els.toast.classList.remove("is-visible"), 1900);
}

function requireAction(cost = 1) {
  void cost;
  return true;
}

function runAction(action) {
  const handlers = {
    old: () => openConsortForm({
      title: "潜邸旧人",
      origin: "潜邸旧人",
      channelOptions: ["太子妃", "太子侧妃", "太子侍妾"],
      rankOptions: RANKS.map((rank) => rank.name),
    }),
    recruit: () => openConsortForm({
      title: "年度选秀",
      origin: "当朝新人",
      channelOptions: ["年度选秀"],
      rankOptions: RANKS.filter((rank) => rank.name !== "皇后").map((rank) => rank.name),
    }),
    official: () => openConsortForm({
      title: "文武官员进献",
      origin: "当朝新人",
      channelOptions: ["文武官员进献"],
      rankOptions: RANKS.filter((rank) => rank.name !== "皇后").map((rank) => rank.name),
    }),
    folk: () => openConsortForm({
      title: "民间寻访",
      origin: "当朝新人",
      channelOptions: ["民间寻访"],
      rankOptions: RANKS.filter((rank) => rank.name !== "皇后").map((rank) => rank.name),
    }),
    tribute: () => openConsortForm({
      title: "外族藩邦进贡",
      origin: "当朝新人",
      channelOptions: ["外族藩邦进贡"],
      rankOptions: RANKS.filter((rank) => rank.name !== "皇后").map((rank) => rank.name),
    }),
    customPerson: () => openChronicleEvent("纳选记事"),
    festival: openFestival,
    title: openTitleChange,
    promote: openPromote,
    demote: openDemote,
    cold: openCold,
    pardon: openPardon,
    death: openDeath,
    personEvent: () => openTargetEvent("嫔妃履历", activePeople()),
    coldEvent: () => openTargetEvent("冷宫记事", coldPeople()),
    posthumous: openPosthumous,
    deadEvent: () => openTargetEvent("身后记录", deadPeople()),
    birth: openBirth,
    heir: openHeir,
    childTitle: openChildTitle,
    childEvent: openChildEvent,
    setYear: openSetYear,
    chronicleEvent: () => openChronicleEvent("王朝大事"),
  };
  handlers[action]?.();
}

function openConsortForm(config) {
  const generated = makeConsort(config.title);
  const defaultRank = config.rankOptions.includes("良人") ? "良人" : config.rankOptions[0];
  showModal(config.title, `
    <form class="form-grid" id="consortForm">
      <div class="field"><label>姓名</label><input name="name" value="${esc(generated.name)}" maxlength="8" required /></div>
      <div class="field"><label>封号</label><input name="title" value="" maxlength="2" placeholder="可留空，日后再赐" /></div>
      <div class="field"><label>入宫渠道</label><select name="channel">${config.channelOptions.map((item) => option(item)).join("")}</select></div>
      <div class="field"><label>初始位份</label><select name="rank">${config.rankOptions.map((rank) => option(rank, rank === defaultRank)).join("")}</select></div>
      <div class="field"><label>纪年</label><input type="number" name="year" min="0" value="${esc(state.year)}" /></div>
      <button class="form-btn primary" type="submit">入宫</button>
    </form>
  `);
  document.querySelector("#consortForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const year = cleanYear(data.year);
    const rankName = data.rank;
    if (rankName === "皇后") {
      if (activeQueen()) return toast("皇后独席已满");
      if (hasYuanQueen()) return toast("继后须由皇贵妃、贵妃或妃晋册");
    } else if (!canUseRank(rankName)) {
      return toast(`${rankName}席位已满`);
    }
    if (!requireAction()) return;
    const person = addPerson(state, {
      name: data.name.trim() || generated.name,
      title: data.title.trim(),
      rank: rankName,
      origin: config.origin,
      channel: data.channel,
      joined: year,
      queenType: rankName === "皇后" ? "元后" : "",
      queenYear: rankName === "皇后" ? year : "",
    });
    record(state, `${data.channel}，${person.name}入宫，初封${person.rank}。`, year);
    closeModal();
    toast(`${person.name}入宫`);
    render();
  });
}

function makeConsort(channel) {
  return {
    name: pick(names.family) + pick(names.girl),
    title: "",
  };
}

function openTitleChange() {
  const candidates = activePeople();
  if (!candidates.length) return toast("暂无可改封号人选");
  choosePerson("改赐封号", candidates, (person) => {
    showModal("改赐封号", `
      <form class="form-grid" id="titleForm">
        <div class="field"><label>姓名</label><input value="${esc(person.name)}" disabled /></div>
        <div class="field"><label>当前位份</label><input value="${esc(person.rank)}" disabled /></div>
        <div class="field"><label>新封号</label><input name="title" value="${esc(person.title)}" maxlength="2" placeholder="留空即无封号" /></div>
        <div class="field"><label>纪年</label><input type="number" name="year" min="0" value="${esc(state.year)}" /></div>
        <button class="form-btn primary" type="submit">钦定</button>
      </form>
    `);
    document.querySelector("#titleForm").addEventListener("submit", (event) => {
      event.preventDefault();
      if (!requireAction()) return;
      const data = Object.fromEntries(new FormData(event.currentTarget));
      const year = cleanYear(data.year);
      const oldTitle = person.title;
      person.title = data.title.trim();
      const actionText = person.title
        ? `${oldTitle ? `改${oldTitle}封号为` : "赐封号"}${person.title}`
        : `${oldTitle ? `剥夺${oldTitle}封号` : "仍无封号"}`;
      person.history.push(`${yearName(state, year)} ${actionText}`);
      record(state, `${person.name}${actionText}。`, year);
      closeModal();
      render();
    });
  });
}

function openFestival() {
  const candidates = activePeople();
  if (!candidates.length) return toast("后宫无人可赏");
  choosePerson("节日嘉奖", candidates, (person) => {
    if (!requireAction()) return;
    person.history.push(`${yearName()} 节日嘉奖，赐封赏`);
    record(state, `节日嘉奖${consortName(person)}。`);
    closeModal();
    toast("已入履历");
    render();
  });
}

function openPromote() {
  const candidates = activePeople().filter((person) => rankIndex(person.rank) > 0);
  if (!candidates.length) return toast("暂无可晋位人选");
  choosePerson("晋位", candidates, (person) => {
    const higher = RANKS.filter((rank) => rankIndex(rank.name) < rankIndex(person.rank));
    const available = higher.filter((rank) => {
      if (rank.name === "皇后") return canBecomeQueen(person);
      return canUseRank(rank.name, person);
    });
    if (!available.length) return toast("无可用高位席位");
    chooseRank("晋至", available, (rankName) => {
      if (!requireAction()) return;
      const oldRank = person.rank;
      const year = state.year;
      assignRank(person, rankName, year);
      person.history.push(`${yearName(state, year)} 由${oldRank}晋${rankName}`);
      record(state, `${person.name}由${oldRank}晋为${rankName}。`, year);
      closeModal();
      render();
    });
  });
}

function assignRank(person, rankName, year) {
  const oldRank = person.rank;
  if (oldRank === "皇后" && rankName !== "皇后") {
    person.formerQueenType = person.queenType || person.formerQueenType || "废后";
    person.queenType = "";
  }
  person.rank = rankName;
  if (rankName === "皇后") {
    person.queenType = hasYuanQueen() ? "继后" : "元后";
    person.queenYear = year;
    if (person.queenType === "继后") {
      state.children
        .filter((child) => child.motherId === person.id && child.born < year && child.label === "普通庶出")
        .forEach((child) => {
          child.label = "继后庶出";
          child.history.push(`${yearName(state, year)} 生母扶正为继后，改记继后庶出`);
        });
      person.history.push(`${yearName(state, year)} 册立继后，原${oldRank}席位空出`);
    } else {
      person.history.push(`${yearName(state, year)} 册立元后`);
    }
  }
}

function openDemote() {
  const candidates = activePeople().filter((person) => person.rank !== "良人");
  if (!candidates.length) return toast("暂无可降位人选");
  choosePerson("降位", candidates, (person) => {
    const lower = RANKS.filter((rank) => rankIndex(rank.name) > rankIndex(person.rank) && canUseRank(rank.name, person));
    chooseRank("降至", lower, (rankName) => {
      if (!requireAction()) return;
      const oldRank = person.rank;
      assignRank(person, rankName, state.year);
      person.history.push(`${yearName()} 由${oldRank}降${rankName}`);
      record(state, `${person.name}由${oldRank}降为${rankName}。`);
      closeModal();
      render();
    });
  });
}

function openCold() {
  const candidates = activePeople();
  if (!candidates.length) return toast("暂无可入冷宫人选");
  choosePerson("打入冷宫", candidates, (person) => {
    if (!requireAction()) return;
    const oldRank = person.rank;
    if (person.rank === "皇后") {
      person.formerQueenType = person.queenType || person.formerQueenType || "废后";
      person.queenType = "";
    }
    person.status = "cold";
    person.rank = "良人";
    person.title = "";
    person.coldYear = state.year;
    person.history.push(`${yearName()} 因失德入冷宫，撤${oldRank}`);
    record(state, `${person.name}入冷宫，${oldRank}席位空出。`);
    closeModal();
    render();
  });
}

function openPardon() {
  const candidates = coldPeople();
  if (!candidates.length) return toast("冷宫无人");
  choosePerson("复位复宠", candidates, (person) => {
    if (!requireAction()) return;
    person.status = "active";
    person.rank = "良人";
    person.history.push(`${yearName()} 释出冷宫，复为良人`);
    record(state, `${person.name}释出冷宫，复为良人。`);
    closeModal();
    render();
  });
}

function openDeath() {
  const candidates = activePeople();
  if (!candidates.length) return toast("暂无在位嫔妃");
  choosePerson("薨逝", candidates, (person) => {
    showModal("薨逝追封", `
      <form class="form-grid" id="deathForm">
        <div class="field"><label>薨逝纪年</label><input type="number" name="year" min="0" value="${esc(state.year)}" /></div>
        <div class="field"><label>原因</label><input name="reason" value="病逝" maxlength="12" /></div>
        <div class="field"><label>追封</label><select name="posthumous">
          ${option("", true)}
          ${RANKS.slice(0, 6).map((rank) => option(rank.name)).join("")}
        </select></div>
        <button class="form-btn primary" type="submit">入已故档</button>
      </form>
    `);
    document.querySelector("#deathForm").addEventListener("submit", (event) => {
      event.preventDefault();
      if (!requireAction()) return;
      const data = Object.fromEntries(new FormData(event.currentTarget));
      const year = cleanYear(data.year);
      const oldRank = person.rank;
      person.status = "dead";
      person.deathYear = year;
      person.deathReason = data.reason.trim() || "病逝";
      person.posthumous = data.posthumous;
      person.history.push(`${yearName(state, year)} ${person.deathReason}${data.posthumous ? `，追封${data.posthumous}` : ""}`);
      record(state, `${person.name}薨逝，${oldRank}席位空出${data.posthumous ? `，追封${data.posthumous}` : ""}。`, year);
      closeModal();
      render();
    });
  });
}

function openPosthumous() {
  const candidates = deadPeople();
  if (!candidates.length) return toast("已故档无人");
  choosePerson("死后追封", candidates, (person) => {
    showModal("死后追封", `
      <form class="form-grid" id="posthumousForm">
        <div class="field"><label>追封位份</label><select name="rank">${RANKS.slice(0, 6).map((rank) => option(rank.name, rank.name === (person.posthumous || "皇贵妃"))).join("")}</select></div>
        <div class="field"><label>美谥</label><input name="shi" value="${esc(person.posthumous || "")}" maxlength="8" /></div>
        <div class="field"><label>纪年</label><input type="number" name="year" min="0" value="${esc(state.year)}" /></div>
        <button class="form-btn primary" type="submit">追封</button>
      </form>
    `);
    document.querySelector("#posthumousForm").addEventListener("submit", (event) => {
      event.preventDefault();
      if (!requireAction()) return;
      const data = Object.fromEntries(new FormData(event.currentTarget));
      const year = cleanYear(data.year);
      person.posthumous = data.rank;
      const shi = data.shi.trim();
      person.history.push(`${yearName(state, year)} 死后追封${data.rank}${shi ? `，谥${shi}` : ""}`);
      record(state, `${person.name}死后追封${data.rank}${shi ? `，谥${shi}` : ""}。`, year);
      closeModal();
      render();
    });
  });
}

function openBirth() {
  const mothers = activePeople();
  if (!mothers.length) return toast("后宫无人");
  choosePerson("添嗣", mothers, (mother) => {
    const gender = Math.random() > 0.45 ? "皇子" : "公主";
    const childName = gender === "皇子" ? pick(names.boy) : pick(names.princess);
    showModal("添嗣", `
      <form class="form-grid" id="birthForm">
        <div class="field"><label>姓名</label><input name="name" value="${esc(childName)}" maxlength="8" required /></div>
        <div class="field"><label>性别</label><select name="gender">${option("皇子", gender === "皇子")}${option("公主", gender === "公主")}</select></div>
        <div class="field"><label>出生纪年</label><input type="number" name="year" min="0" value="${esc(state.year)}" /></div>
        <div class="field"><label>初封</label><input name="title" value="未封" maxlength="8" /></div>
        <button class="form-btn primary" type="submit">入玉牒</button>
      </form>
    `);
    document.querySelector("#birthForm").addEventListener("submit", (event) => {
      event.preventDefault();
      if (!requireAction()) return;
      const data = Object.fromEntries(new FormData(event.currentTarget));
      const born = cleanYear(data.year);
      const label = childLabel(mother, born);
      const child = addChild(state, {
        name: data.name.trim() || childName,
        gender: data.gender,
        motherId: mother.id,
        born,
        label,
        title: data.title.trim() || "未封",
      });
      child.history.push(`${yearName(state, born)} 诞生，记${label}`);
      mother.history.push(`${yearName(state, born)} 诞育${child.gender}${child.name}`);
      record(state, `${consortName(mother)}诞育${child.gender}${child.name}，记${label}。`, born);
      closeModal();
      render();
    });
  });
}

function childLabel(mother, born) {
  if (mother.status === "active" && mother.rank === "皇后") {
    if (mother.queenType === "元后" && Number(born) >= Number(mother.queenYear || 0)) return "元嫡";
    if (mother.queenType === "继后" && Number(born) >= Number(mother.queenYear || 0)) return "继嫡";
    if (mother.queenType === "继后") return "继后庶出";
  }
  return "普通庶出";
}

function openHeir() {
  const princes = state.children.filter((child) => child.gender === "皇子" && child.status === "在世");
  if (!princes.length) return toast("暂无皇子");
  showModal("立储", princes.map((child) => {
    const mother = state.people.find((person) => person.id === child.motherId);
    return `
      <button class="choice-btn" data-child="${child.id}">
        <strong>${esc(child.name)}${child.heir ? " · 现任太子" : ""}</strong>
        <small>${esc(child.label)} · 生母${esc(mother ? consortName(mother) : "失考")}</small>
      </button>
    `;
  }).join(""));
  els.modalBody.querySelectorAll("[data-child]").forEach((button) => {
    button.addEventListener("click", () => {
      if (!requireAction()) return;
      const id = Number(button.dataset.child);
      state.children.forEach((child) => {
        child.heir = child.id === id;
      });
      const heir = state.children.find((child) => child.id === id);
      heir.title = "皇太子";
      heir.history.push(`${yearName()} 册立皇太子`);
      record(state, `册立${heir.name}为皇太子，不以嫡庶长幼为限。`);
      closeModal();
      render();
    });
  });
}

function openChildTitle() {
  if (!state.children.length) return toast("玉牒无人");
  chooseChild("封爵赐号", state.children, (child) => {
    const titles = child.gender === "皇子" ? PRINCE_TITLES : PRINCESS_TITLES;
    showModal("封爵赐号", `
      <form class="form-grid" id="childTitleForm">
        <div class="field"><label>爵位封号</label><select name="title">${titles.map((item) => option(item, item === child.title)).join("")}</select></div>
        <div class="field"><label>纪年</label><input type="number" name="year" min="0" value="${esc(state.year)}" /></div>
        <button class="form-btn primary" type="submit">册封</button>
      </form>
    `);
    document.querySelector("#childTitleForm").addEventListener("submit", (event) => {
      event.preventDefault();
      if (!requireAction()) return;
      const data = Object.fromEntries(new FormData(event.currentTarget));
      const year = cleanYear(data.year);
      child.title = data.title;
      child.history.push(`${yearName(state, year)} 册封${data.title}`);
      record(state, `${child.name}册封${data.title}，不以嫡庶为限。`, year);
      closeModal();
      render();
    });
  });
}

function openChildEvent() {
  if (!state.children.length) return toast("玉牒无人");
  chooseChild("子嗣履历", state.children, (child) => {
    showModal("子嗣履历", `
      <form class="form-grid" id="childEventForm">
        <div class="field"><label>事项</label><select name="type">${CHILD_EVENTS.map((item) => option(item)).join("")}</select></div>
        <div class="field"><label>纪年</label><input type="number" name="year" min="0" value="${esc(state.year)}" /></div>
        <div class="field"><label>备注</label><input name="note" maxlength="30" placeholder="可留空" /></div>
        <button class="form-btn primary" type="submit">入谱</button>
      </form>
    `);
    document.querySelector("#childEventForm").addEventListener("submit", (event) => {
      event.preventDefault();
      if (!requireAction()) return;
      const data = Object.fromEntries(new FormData(event.currentTarget));
      const year = cleanYear(data.year);
      const text = `${data.type}${data.note.trim() ? `：${data.note.trim()}` : ""}`;
      child.history.push(`${yearName(state, year)} ${text}`);
      if (["夭折", "病逝"].includes(data.type)) {
        child.status = data.type;
        child.heir = false;
      }
      record(state, `${child.name}${text}。`, year);
      closeModal();
      render();
    });
  });
}

function openTargetEvent(title, candidates) {
  if (!candidates.length) return toast("暂无可记事对象");
  choosePerson(title, candidates, (person) => {
    showModal(title, `
      <form class="form-grid" id="targetEventForm">
        <div class="field"><label>纪年</label><input type="number" name="year" min="0" value="${esc(state.year)}" /></div>
        <div class="field"><label>事项</label><input name="text" maxlength="36" required placeholder="贤良、失德、家族获罪等" /></div>
        <button class="form-btn primary" type="submit">入档</button>
      </form>
    `);
    document.querySelector("#targetEventForm").addEventListener("submit", (event) => {
      event.preventDefault();
      if (!requireAction()) return;
      const data = Object.fromEntries(new FormData(event.currentTarget));
      const year = cleanYear(data.year);
      const text = data.text.trim();
      person.history.push(`${yearName(state, year)} ${text}`);
      record(state, `${person.name}${text}。`, year);
      closeModal();
      render();
    });
  });
}

function openChronicleEvent(title) {
  showModal(title, `
    <form class="form-grid" id="chronicleEventForm">
      <div class="field"><label>纪年</label><input type="number" name="year" min="0" value="${esc(state.year)}" /></div>
      <div class="field"><label>大事</label><input name="text" maxlength="46" required placeholder="登基、改元、家族封赏、朝堂事件等" /></div>
      <button class="form-btn primary" type="submit">入史</button>
    </form>
  `);
  document.querySelector("#chronicleEventForm").addEventListener("submit", (event) => {
    event.preventDefault();
    if (!requireAction()) return;
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const year = cleanYear(data.year);
    record(state, data.text.trim(), year);
    closeModal();
    render();
  });
}

function openSetYear() {
  showModal("纪年", `
    <form class="form-grid" id="setYearForm">
      <div class="field"><label>王朝</label><input name="dynasty" value="${esc(state.dynasty)}" maxlength="10" required /></div>
      <div class="field"><label>年号</label><input name="era" value="${esc(state.era)}" maxlength="6" required /></div>
      <div class="field"><label>当前年份</label><input type="number" name="year" min="1" value="${esc(state.year)}" /></div>
      <button class="form-btn primary" type="submit">钦定</button>
    </form>
  `);
  document.querySelector("#setYearForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    state.dynasty = data.dynasty.trim() || state.dynasty;
    state.era = data.era.trim() || state.era;
    state.year = cleanYear(data.year, 1);
    record(state, `钦定国号年号：${state.dynasty}，${state.era}。`);
    closeModal();
    render();
  });
}

function choosePerson(title, candidates, onChoose) {
  showModal(title, candidates.map((person) => `
    <button class="choice-btn" data-person="${person.id}">
      <strong>${esc(consortName(person))}</strong>
      <small>${esc(person.origin)} · ${esc(person.channel)}</small>
    </button>
  `).join(""));
  els.modalBody.querySelectorAll("[data-person]").forEach((button) => {
    button.addEventListener("click", () => {
      const person = state.people.find((item) => item.id === Number(button.dataset.person));
      onChoose(person);
    });
  });
}

function chooseChild(title, candidates, onChoose) {
  showModal(title, candidates.map((child) => `
    <button class="choice-btn" data-child="${child.id}">
      <strong>${esc(child.name)} · ${esc(child.gender)}</strong>
      <small>${esc(child.label)} · ${esc(child.title)} · ${esc(child.status)}</small>
    </button>
  `).join(""));
  els.modalBody.querySelectorAll("[data-child]").forEach((button) => {
    button.addEventListener("click", () => {
      const child = state.children.find((item) => item.id === Number(button.dataset.child));
      onChoose(child);
    });
  });
}

function chooseRank(title, ranks, onChoose) {
  showModal(title, ranks.map((rank) => `
    <button class="choice-btn" data-rank="${esc(rank.name)}">
      <strong>${esc(rank.name)}</strong>
      <small>${rank.high ? `定额 ${rankOccupants(rank.name).length}/${rank.cap}` : "无定额"}</small>
    </button>
  `).join(""));
  els.modalBody.querySelectorAll("[data-rank]").forEach((button) => {
    button.addEventListener("click", () => onChoose(button.dataset.rank));
  });
}

function advanceYear() {
  state.year += 1;
  record(state, `${yearName()} 新岁开笔。`);
  render();
}

function renameDynasty() {
  openSetYear();
}

function resetGame() {
  showModal("一键清空", `
    <div class="empty-state">清空后，嫔妃、子嗣、冷宫、已故和大事记都会删除，只保留一个空白档。</div>
    <button class="form-btn danger" id="confirmReset">全部清空</button>
  `);
  document.querySelector("#confirmReset").addEventListener("click", () => {
    localStorage.removeItem(SAVE_KEY);
    state = defaultGame();
    closeModal();
    render();
  });
}

function cleanYear(value, fallback = state.year) {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed)) return fallback;
  return Math.max(0, parsed);
}

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

document.querySelectorAll(".nav-btn").forEach((button) => {
  button.addEventListener("click", () => {
    const view = button.dataset.view;
    document.querySelectorAll(".nav-btn").forEach((item) => item.classList.toggle("is-active", item === button));
    document.querySelectorAll(".view").forEach((item) => item.classList.toggle("is-active", item.id === `view-${view}`));
    const activeView = document.querySelector(`#view-${view}`);
    els.pageTitle.textContent = activeView.dataset.title;
  });
});

document.querySelectorAll("[data-action]").forEach((button) => {
  button.addEventListener("click", () => runAction(button.dataset.action));
});

els.nextYearBtn.addEventListener("click", advanceYear);
els.resetBtn.addEventListener("click", resetGame);
els.renameBtn.addEventListener("click", renameDynasty);
els.modalClose.addEventListener("click", closeModal);
els.modalBackdrop.addEventListener("click", (event) => {
  if (event.target === els.modalBackdrop) closeModal();
});

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}

render();
