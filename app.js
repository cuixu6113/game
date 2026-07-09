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
const LIMITED_RANKS = RANKS.filter((rank) => Number.isFinite(rank.cap));
const SAVE_KEY = "harem-career-mobile-save-v4";
const LEGACY_SAVE_KEYS = ["harem-career-mobile-save-v3", "harem-career-mobile-save-v2", "harem-career-mobile-save-v1"];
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
  yearMinusBtn: document.querySelector("#yearMinusBtn"),
  yearPlusBtn: document.querySelector("#yearPlusBtn"),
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
    dynasty: "唐",
    era: "乾元",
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
  for (const key of [SAVE_KEY, ...LEGACY_SAVE_KEYS]) {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (saved && Array.isArray(saved.people) && Array.isArray(saved.children)) {
        return migrateGame(saved);
      }
    } catch (error) {
      localStorage.removeItem(key);
    }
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
    person.shi ??= "";
    person.entryAge ??= "";
    person.marriedAge ??= "";
    person.lastBirthYear ??= "";
  });
  game.children.forEach((child) => {
    child.title ??= "未封";
    child.status ??= "在世";
    child.history ??= [];
    child.marriage ??= "";
    child.posthumous ??= "";
    child.deathYear ??= "";
    child.deathReason ??= "";
    child.ageAtRecord ??= "";
    child.ageRecordYear ??= "";
    child.source ??= "手动";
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
    shi: data.shi || "",
    deathYear: data.deathYear || "",
    deathReason: data.deathReason || "",
    coldYear: data.coldYear || "",
    entryAge: data.entryAge || "",
    marriedAge: data.marriedAge || "",
    lastBirthYear: data.lastBirthYear || "",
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
    marriage: data.marriage || "",
    posthumous: data.posthumous || "",
    deathYear: data.deathYear || "",
    deathReason: data.deathReason || "",
    ageAtRecord: data.ageAtRecord ?? "",
    ageRecordYear: data.ageRecordYear ?? "",
    source: data.source || "手动",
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

function rankClass(rankName) {
  return `rank-${rankIndex(rankName) >= 0 ? rankIndex(rankName) : "none"}`;
}

function sortPeopleByRank(list) {
  return [...list].sort((a, b) => rankIndex(a.rank) - rankIndex(b.rank) || Number(a.deathYear || a.joined || 0) - Number(b.deathYear || b.joined || 0) || a.id - b.id);
}

function childOrder(gender, id) {
  return state.children
    .filter((child) => child.gender === gender)
    .sort((a, b) => Number(a.born || 0) - Number(b.born || 0) || a.id - b.id)
    .findIndex((child) => child.id === id) + 1;
}

function isChildDead(child) {
  return child.status !== "在世";
}

function childStatusText(child) {
  return isChildDead(child) ? `已故${child.deathYear ? ` · ${yearName(state, child.deathYear)}` : ""}` : "在世";
}

function childRankName(child) {
  return `${child.gender}第${childOrder(child.gender, child.id) || "?"}`;
}

function personAge(person, atYear = state.year) {
  if (person.entryAge === "" || person.entryAge === undefined) return "";
  return Math.max(0, Number(person.entryAge) + Number(atYear || state.year) - Number(person.joined || state.year));
}

function personAgeText(person) {
  if (person.status === "dead" && person.deathYear) {
    const age = personAge(person, person.deathYear);
    return age === "" ? "已故" : `享年${age}岁`;
  }
  const age = personAge(person);
  return age === "" ? "" : `${age}岁`;
}

function childAge(child, atYear = state.year) {
  if (child.ageAtRecord !== "" && child.ageAtRecord !== undefined) {
    return Math.max(0, Number(child.ageAtRecord) + Number(atYear || state.year) - Number(child.ageRecordYear || state.year));
  }
  return Math.max(0, Number(atYear || state.year) - Number(child.born || state.year));
}

function childAgeText(child) {
  if (isChildDead(child) && child.deathYear) return `享年${childAge(child, child.deathYear)}岁`;
  return `${childAge(child)}岁`;
}

function birthsThisYear() {
  return state.children.filter((child) => child.source === "侍寝" && Number(child.born) === Number(state.year)).length;
}

function birthCooldown(mother) {
  if (!mother.lastBirthYear) return 0;
  return Math.max(0, 2 - (Number(state.year) - Number(mother.lastBirthYear)));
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
  if (!Number.isFinite(rank.cap)) return true;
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

function bindPersonOpenAndVisit(element, person) {
  element.addEventListener("click", () => {
    if (element._tapTimer) {
      window.clearTimeout(element._tapTimer);
      element._tapTimer = null;
      visitConsort(person);
      return;
    }
    element._tapTimer = window.setTimeout(() => {
      element._tapTimer = null;
      openPersonSheet(person.id);
    }, 240);
  });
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
  const highTotal = LIMITED_RANKS.reduce((sum, rank) => sum + rank.cap, 0);
  const highUsed = LIMITED_RANKS.reduce((sum, rank) => sum + rankOccupants(rank.name).length, 0);
  els.seatCount.textContent = `${highUsed}/${highTotal}`;
  els.seatBoard.innerHTML = "";

  HIGH_RANKS.forEach((rank) => {
    const block = document.createElement("section");
    block.className = "rank-block";
    const occupants = rankOccupants(rank.name);
    block.innerHTML = `<div class="rank-title"><span>${rank.name}</span><span>${Number.isFinite(rank.cap) ? `${occupants.length}/${rank.cap}` : `${occupants.length}人`}</span></div>`;
    const grid = document.createElement("div");
    if (Number.isFinite(rank.cap)) {
      grid.className = `slot-grid cols-${rank.cap}`;
      for (let i = 0; i < rank.cap; i += 1) {
        grid.append(renderSeatCard(rank, occupants[i], i));
      }
    } else {
      grid.className = "lower-rank-list";
      if (occupants.length) {
        occupants.forEach((person) => grid.append(renderPillPerson(person)));
      } else {
        grid.innerHTML = `<div class="empty-state">${rank.name}暂无在册</div>`;
      }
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

  card.className = `seat-card ${rankClass(person.rank)} ${person.status === "dead" ? "is-dead" : ""}`;
  card.innerHTML = `
    <div class="portrait" style="${avatarStyle(person)}">${esc(shortName(person))}</div>
      <div class="seat-info">
      <strong>${esc(palaceName(person))}</strong>
      <small>${esc(personAgeText(person))}</small>
    </div>
    ${person.queenType ? `<span class="seat-badge">${esc(person.queenType)}</span>` : ""}
  `;
  bindPersonOpenAndVisit(card, person);
  return card;
}

function renderPillPerson(person) {
  const pill = document.createElement("article");
  pill.className = `pill-person ${rankClass(person.rank)} ${person.status === "dead" ? "is-dead" : ""}`;
  pill.innerHTML = `
    <div class="portrait" style="${avatarStyle(person)}">${esc(shortName(person))}</div>
    <div>
      <span>${esc(palaceName(person))}</span>
      <small>${esc(personAgeText(person))}</small>
    </div>
  `;
  bindPersonOpenAndVisit(pill, person);
  return pill;
}

function renderPeople() {
  const active = sortPeopleByRank(activePeople());
  els.activeCount.textContent = `${active.length}人`;
  els.peopleList.innerHTML = active.length ? "" : `<div class="empty-state">暂无在位嫔妃</div>`;
  active.forEach((person) => els.peopleList.append(renderPersonCard(person)));

  const cold = sortPeopleByRank(coldPeople());
  els.coldCount.textContent = `${cold.length}人`;
  els.coldList.innerHTML = cold.length ? "" : `<div class="empty-state">冷宫暂无人</div>`;
  cold.forEach((person) => els.coldList.append(renderPersonCard(person)));

  const dead = sortPeopleByRank(deadPeople());
  els.deadCount.textContent = `${dead.length}人`;
  els.deadList.innerHTML = dead.length ? "" : `<div class="empty-state">已故档暂无人</div>`;
  if (dead.length) {
    RANKS.forEach((rank) => {
      const groupPeople = dead.filter((person) => person.rank === rank.name || person.posthumous === rank.name);
      if (!groupPeople.length) return;
      const group = document.createElement("section");
      group.className = "rank-block";
      group.innerHTML = `<div class="rank-title"><span>${rank.name}</span><span>${groupPeople.length}人</span></div>`;
      const list = document.createElement("div");
      list.className = "card-list";
      groupPeople.forEach((person) => list.append(renderPersonCard(person)));
      group.append(list);
      els.deadList.append(group);
    });
  }
}

function renderPersonCard(person) {
  const card = document.createElement("article");
  card.className = `person-card ${rankClass(person.rank)} ${person.status === "dead" ? "is-dead" : ""} ${person.status === "cold" ? "is-cold" : ""}`;
  const queenLabel = person.queenType || person.formerQueenType;
  const statusDetail = person.status === "dead"
    ? `${yearName(state, person.deathYear || state.year)}薨逝`
    : person.status === "cold"
      ? `${yearName(state, person.coldYear || state.year)}入冷宫`
      : "";
  card.innerHTML = `
    <div class="portrait" style="${avatarStyle(person)}">${esc(shortName(person))}</div>
    <div class="person-main">
      <strong>${esc(consortName(person))}</strong>
      <small>${esc([personAgeText(person), statusDetail].filter(Boolean).join(" · "))}</small>
      <div class="tag-row">
        <span class="tag red">${esc(statusName(person.status))}</span>
        <span class="tag jade">${esc(person.rank)}</span>
        ${queenLabel ? `<span class="tag jade">${esc(queenLabel)}</span>` : ""}
        ${person.posthumous ? `<span class="tag red">追封${esc(person.posthumous)}</span>` : ""}
        ${person.shi ? `<span class="tag">谥${esc(person.shi)}</span>` : ""}
      </div>
    </div>
  `;
  bindPersonOpenAndVisit(card, person);
  return card;
}

function renderChildren() {
  const children = [...state.children].sort((a, b) => Number(a.born || 0) - Number(b.born || 0) || a.id - b.id);
  const princes = children.filter((child) => child.gender === "皇子");
  const princesses = children.filter((child) => child.gender === "公主");
  els.childCount.textContent = `${children.length}人`;
  els.childrenList.innerHTML = children.length ? "" : `<div class="empty-state">玉牒暂无子嗣</div>`;
  renderChildGroup("皇子", princes);
  renderChildGroup("公主", princesses);
}

function renderChildGroup(title, children) {
  const group = document.createElement("section");
  group.className = "child-group";
  group.innerHTML = `<div class="rank-title"><span>${title}</span><span>${children.length}人</span></div>`;
  const list = document.createElement("div");
  list.className = "card-list";
  if (children.length) {
    children.forEach((child) => list.append(renderChildCard(child)));
  } else {
    list.innerHTML = `<div class="empty-state">暂无${title}</div>`;
  }
  group.append(list);
  els.childrenList.append(group);
}

function renderChildCard(child) {
  const mother = state.people.find((person) => person.id === child.motherId);
  const card = document.createElement("article");
  card.className = `child-card ${isChildDead(child) ? "is-dead" : ""}`;
  card.innerHTML = `
    <div class="portrait" style="${avatarStyle(child)}">${esc(child.name.slice(-2))}</div>
    <div class="child-main">
      <strong>${child.heir ? "皇太子 " : ""}${esc(child.name)} <span>${esc(childRankName(child))}</span></strong>
      <small>${esc(child.gender)} · ${esc(childAgeText(child))} · 生母 ${esc(mother ? consortName(mother) : "失考")}</small>
      <div class="tag-row">
        <span class="tag red">${esc(child.label)}</span>
        <span class="tag jade">${esc(child.title)}</span>
        <span class="tag">${esc(yearName(state, child.born))}生</span>
        <span class="tag">${esc(childStatusText(child))}</span>
        ${child.marriage ? `<span class="tag jade">${esc(child.marriage)}</span>` : ""}
        ${child.posthumous ? `<span class="tag red">追封${esc(child.posthumous)}</span>` : ""}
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
    <div class="person-card ${rankClass(person.rank)} ${person.status === "dead" ? "is-dead" : ""} ${person.status === "cold" ? "is-cold" : ""}">
      <div class="portrait" style="${avatarStyle(person)}">${esc(shortName(person))}</div>
      <div class="person-main">
        <strong>${esc(palaceName(person))}</strong>
        <small>${esc([
          personAgeText(person),
          person.marriedAge ? `迎娶${person.marriedAge}岁` : "",
          person.entryAge ? `入宫${person.entryAge}岁` : "",
        ].filter(Boolean).join(" · "))}</small>
        <div class="tag-row">
          <span class="tag red">${esc(statusName(person.status))}</span>
          <span class="tag jade">${esc(person.rank)}</span>
          ${queenLabel ? `<span class="tag jade">${esc(queenLabel)}</span>` : ""}
          ${person.posthumous ? `<span class="tag red">追封${esc(person.posthumous)}</span>` : ""}
        </div>
      </div>
    </div>
    <div class="tag-row">${childRows || '<span class="tag">无子嗣</span>'}</div>
    <div class="detail-actions">
      ${person.status === "active" ? `
        <button class="command-btn" data-person-action="title">封号</button>
        <button class="command-btn" data-person-action="promote">晋位</button>
        <button class="command-btn" data-person-action="demote">降位</button>
        <button class="command-btn" data-person-action="birth">侍寝</button>
        ${person.origin === "潜邸旧人" ? '<button class="command-btn" data-person-action="oldChild">潜邸子嗣</button>' : ""}
        <button class="command-btn" data-person-action="event">记事</button>
        <button class="command-btn" data-person-action="cold">冷宫</button>
        <button class="command-btn danger" data-person-action="death">去世</button>
      ` : ""}
      ${person.status === "cold" ? `
        <button class="command-btn" data-person-action="pardon">复位</button>
        <button class="command-btn" data-person-action="event">记事</button>
        <button class="command-btn danger" data-person-action="death">去世</button>
      ` : ""}
      ${person.status === "dead" ? `
        <button class="command-btn" data-person-action="posthumous">追封</button>
        <button class="command-btn" data-person-action="event">身后记事</button>
      ` : ""}
    </div>
    <div class="archive-box" open><summary>编年履历</summary><div>${history || "<p>暂无履历</p>"}</div></div>
    <button class="form-btn danger" id="deletePersonBtn">删除此人</button>
  `);
  els.modalBody.querySelectorAll("[data-person-action]").forEach((button) => {
    button.addEventListener("click", () => handlePersonAction(person.id, button.dataset.personAction));
  });
  document.querySelector("#deletePersonBtn").addEventListener("click", () => confirmDeletePerson(person.id));
}

function openChildSheet(id) {
  const child = state.children.find((item) => item.id === id);
  if (!child) return;
  const mother = state.people.find((person) => person.id === child.motherId);
  const history = child.history.map((line) => `<p>${esc(line)}</p>`).join("");
  showModal(child.name, `
    <div class="child-card ${isChildDead(child) ? "is-dead" : ""}">
      <div class="portrait" style="${avatarStyle(child)}">${esc(child.name.slice(-2))}</div>
      <div class="child-main">
        <strong>${child.heir ? "皇太子 " : ""}${esc(child.name)} <span>${esc(childRankName(child))}</span></strong>
        <small>${esc(child.gender)} · ${esc(childAgeText(child))} · ${esc(yearName(state, child.born))}生</small>
        <div class="tag-row">
          <span class="tag red">${esc(child.label)}</span>
          <span class="tag jade">${esc(child.title)}</span>
          <span class="tag">生母 ${esc(mother ? consortName(mother) : "失考")}</span>
          <span class="tag">${esc(childStatusText(child))}</span>
          ${child.marriage ? `<span class="tag jade">${esc(child.marriage)}</span>` : ""}
          ${child.posthumous ? `<span class="tag red">追封${esc(child.posthumous)}</span>` : ""}
        </div>
      </div>
    </div>
    <div class="detail-actions">
      ${!isChildDead(child) ? `
        <button class="command-btn" data-child-action="title">升降封爵</button>
        ${child.gender === "皇子" ? '<button class="command-btn" data-child-action="heir">立储</button>' : ""}
        <button class="command-btn" data-child-action="marriage">婚姻</button>
        <button class="command-btn" data-child-action="event">履历</button>
        <button class="command-btn danger" data-child-action="death">去世</button>
      ` : `
        <button class="command-btn" data-child-action="posthumous">追封</button>
        <button class="command-btn" data-child-action="event">身后记事</button>
      `}
    </div>
    <div class="archive-box" open><summary>人生履历</summary><div>${history || "<p>暂无专属履历</p>"}</div></div>
    <button class="form-btn danger" id="deleteChildBtn">删除此子嗣</button>
  `);
  els.modalBody.querySelectorAll("[data-child-action]").forEach((button) => {
    button.addEventListener("click", () => handleChildAction(child.id, button.dataset.childAction));
  });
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

function handlePersonAction(id, action) {
  const person = state.people.find((item) => item.id === id);
  if (!person) return;
  ({
    title: () => openTitleEditor(person),
    promote: () => openPromotePerson(person),
    demote: () => openDemotePerson(person),
    birth: () => visitConsort(person),
    oldChild: () => openOldChildForm(person),
    event: () => openPersonNote(person, person.status === "dead" ? "身后记事" : "嫔妃记事"),
    cold: () => openColdPerson(person),
    pardon: () => openPardonPerson(person),
    death: () => openDeathPerson(person),
    posthumous: () => openPosthumousPerson(person),
  }[action]?.());
}

function handleChildAction(id, action) {
  const child = state.children.find((item) => item.id === id);
  if (!child) return;
  ({
    title: () => openChildTitleEditor(child),
    heir: () => setHeir(child),
    marriage: () => openChildMarriage(child),
    event: () => openChildNote(child, isChildDead(child) ? "身后记事" : "子嗣履历"),
    death: () => openChildDeath(child),
    posthumous: () => openChildPosthumous(child),
  }[action]?.());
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
    maid: () => openConsortForm({
      title: "宫女晋升",
      origin: "宫人晋升",
      channelOptions: ["宫女晋升"],
      rankOptions: ["良人", "美人", "才人", "贵人"],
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
  const isOld = config.origin === "潜邸旧人";
  showModal(config.title, `
    <form class="form-grid" id="consortForm">
      <div class="field"><label>姓名</label><input name="name" value="${esc(generated.name)}" maxlength="8" required /></div>
      <div class="field"><label>封号</label><input name="title" value="" maxlength="2" placeholder="可留空，日后再赐" /></div>
      ${isOld ? '<div class="field"><label>迎娶年龄</label><input type="number" name="marriedAge" min="0" placeholder="如 16" required /></div>' : ""}
      <div class="field"><label>入宫年龄</label><input type="number" name="entryAge" min="0" placeholder="如 18" required /></div>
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
      entryAge: data.entryAge ? Number(data.entryAge) : "",
      marriedAge: data.marriedAge ? Number(data.marriedAge) : "",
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

function openTitleEditor(person) {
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
}

function openPromotePerson(person) {
  if (person.status !== "active") return toast("只有在位嫔妃可晋位");
  const higher = RANKS.filter((rank) => rankIndex(rank.name) < rankIndex(person.rank));
  const available = higher.filter((rank) => {
    if (rank.name === "皇后") return canBecomeQueen(person);
    return canUseRank(rank.name, person);
  });
  if (!available.length) return toast("暂无可晋位位份");
  chooseRank("晋至", available, (rankName) => {
    const oldRank = person.rank;
    const year = state.year;
    assignRank(person, rankName, year);
    person.history.push(`${yearName(state, year)} 由${oldRank}晋${rankName}`);
    record(state, `${person.name}由${oldRank}晋为${rankName}。`, year);
    closeModal();
    render();
  });
}

function openDemotePerson(person) {
  if (person.status !== "active") return toast("只有在位嫔妃可降位");
  if (person.rank === "良人") return toast("已是最低位份");
  const lower = RANKS.filter((rank) => rankIndex(rank.name) > rankIndex(person.rank) && canUseRank(rank.name, person));
  chooseRank("降至", lower, (rankName) => {
    const oldRank = person.rank;
    assignRank(person, rankName, state.year);
    person.history.push(`${yearName()} 由${oldRank}降${rankName}`);
    record(state, `${person.name}由${oldRank}降为${rankName}。`);
    closeModal();
    render();
  });
}

function openColdPerson(person) {
  if (person.status !== "active") return toast("此人不在位");
  const oldRank = person.rank;
  if (person.rank === "皇后") {
    person.formerQueenType = person.queenType || person.formerQueenType || "废后";
    person.queenType = "";
  }
  person.status = "cold";
  person.rank = "良人";
  person.title = "";
  person.coldYear = state.year;
  person.history.push(`${yearName()} 入冷宫，撤${oldRank}`);
  record(state, `${person.name}入冷宫，${oldRank}席位空出。`);
  closeModal();
  render();
}

function openPardonPerson(person) {
  if (person.status !== "cold") return toast("此人不在冷宫");
  person.status = "active";
  person.rank = "良人";
  person.history.push(`${yearName()} 释出冷宫，复为良人`);
  record(state, `${person.name}释出冷宫，复为良人。`);
  closeModal();
  render();
}

function openDeathPerson(person) {
  if (person.status === "dead") return openPosthumousPerson(person);
  showModal("去世追封", `
    <form class="form-grid" id="deathForm">
      <div class="field"><label>去世纪年</label><input type="number" name="year" min="0" value="${esc(state.year)}" /></div>
      <div class="field"><label>原因</label><input name="reason" value="病逝" maxlength="12" /></div>
      <div class="field"><label>追封位份</label><select name="posthumous">
        ${option("", true)}
        ${RANKS.slice(0, 6).map((rank) => option(rank.name)).join("")}
      </select></div>
      <div class="field"><label>谥号</label><input name="shi" maxlength="8" placeholder="可留空" /></div>
      <button class="form-btn primary" type="submit">入已故档</button>
    </form>
  `);
  document.querySelector("#deathForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const year = cleanYear(data.year);
    const oldRank = person.rank;
    if (person.rank === "皇后") {
      person.formerQueenType = person.queenType || person.formerQueenType || "废后";
      person.queenType = "";
    }
    person.status = "dead";
    person.deathYear = year;
    person.deathReason = data.reason.trim() || "病逝";
    if (data.posthumous) {
      person.posthumous = data.posthumous;
      person.rank = data.posthumous;
    }
    person.shi = data.shi.trim();
    person.history.push(`${yearName(state, year)} ${person.deathReason}${data.posthumous ? `，追封${data.posthumous}` : ""}${person.shi ? `，谥${person.shi}` : ""}`);
    record(state, `${person.name}去世，${oldRank}席位空出${data.posthumous ? `，追封${data.posthumous}` : ""}${person.shi ? `，谥${person.shi}` : ""}。`, year);
    closeModal();
    render();
  });
}

function openPosthumousPerson(person) {
  showModal("死后追封", `
    <form class="form-grid" id="posthumousForm">
      <div class="field"><label>追封位份</label><select name="rank">${RANKS.slice(0, 6).map((rank) => option(rank.name, rank.name === (person.posthumous || person.rank || "皇贵妃"))).join("")}</select></div>
      <div class="field"><label>谥号</label><input name="shi" value="${esc(person.shi || "")}" maxlength="8" placeholder="可留空" /></div>
      <div class="field"><label>纪年</label><input type="number" name="year" min="0" value="${esc(state.year)}" /></div>
      <button class="form-btn primary" type="submit">更新追封</button>
    </form>
  `);
  document.querySelector("#posthumousForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const year = cleanYear(data.year);
    person.posthumous = data.rank;
    person.rank = data.rank;
    person.shi = data.shi.trim();
    person.history.push(`${yearName(state, year)} 死后追封${data.rank}${person.shi ? `，谥${person.shi}` : ""}`);
    record(state, `${person.name}死后追封${data.rank}${person.shi ? `，谥${person.shi}` : ""}。`, year);
    closeModal();
    render();
  });
}

function openBirthForMother(mother) {
  if (mother.status !== "active") return toast("只有在位嫔妃可添嗣");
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
}

function visitConsort(mother) {
  if (mother.status !== "active") return toast("只有在位嫔妃可侍寝");
  const cooldown = birthCooldown(mother);
  if (cooldown > 0) {
    toast(`${palaceName(mother)}两年内已诞育，暂不会有孕`);
    return;
  }
  if (birthsThisYear() >= 3) {
    toast(`${state.era}${state.year}年已有三名子嗣诞生`);
    return;
  }
  const chance = birthsThisYear() >= 2 ? 0.12 : 0.28;
  if (Math.random() > chance) {
    toast(`${palaceName(mother)}侍寝，未有孕`);
    return;
  }
  const gender = Math.random() > 0.5 ? "皇子" : "公主";
  openAttendanceBirthForm(mother, gender);
}

function openAttendanceBirthForm(mother, gender) {
  const suggestedName = gender === "皇子" ? pick(names.boy) : pick(names.princess);
  const birthYear = state.year;
  showModal(`诞育${gender}`, `
    <form class="form-grid note-paper" id="attendanceBirthForm">
      <div class="empty-state">${esc(palaceName(mother))}诞育${esc(gender)}，请赐名后收入玉牒。</div>
      <div class="field"><label>${esc(gender)}姓名</label><input name="name" value="${esc(suggestedName)}" maxlength="8" required autocomplete="off" /></div>
      <button class="form-btn primary" type="submit">赐名入玉牒</button>
    </form>
  `);
  const nameInput = document.querySelector("#attendanceBirthForm input[name='name']");
  nameInput.focus();
  nameInput.select();
  document.querySelector("#attendanceBirthForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const name = new FormData(event.currentTarget).get("name").trim();
    if (!name) return toast("请先为孩子取名");
    const label = childLabel(mother, birthYear);
    const child = addChild(state, {
      name,
      gender,
      motherId: mother.id,
      born: birthYear,
      label,
      title: "未封",
      source: "侍寝",
    });
    mother.lastBirthYear = birthYear;
    child.history.push(`${yearName(state, birthYear)} 侍寝后诞生，记${label}`);
    mother.history.push(`${yearName(state, birthYear)} 侍寝有孕，诞育${child.gender}${child.name}`);
    record(state, `${consortName(mother)}侍寝有孕，诞育${child.gender}${child.name}，记${label}。`, birthYear);
    closeModal();
    toast(`诞育${child.gender}${child.name}`);
    render();
  });
}

function openOldChildForm(mother) {
  if (mother.origin !== "潜邸旧人") return toast("只有潜邸旧人可录入潜邸子嗣");
  const gender = Math.random() > 0.5 ? "皇子" : "公主";
  const childName = gender === "皇子" ? pick(names.boy) : pick(names.princess);
  showModal("潜邸子嗣", `
    <form class="form-grid" id="oldChildForm">
      <div class="field"><label>姓名</label><input name="name" value="${esc(childName)}" maxlength="8" required /></div>
      <div class="field"><label>性别</label><select name="gender">${option("皇子", gender === "皇子")}${option("公主", gender === "公主")}</select></div>
      <div class="field"><label>当前年龄</label><input type="number" name="age" min="0" value="1" /></div>
      <div class="field"><label>初封</label><input name="title" value="未封" maxlength="8" /></div>
      <button class="form-btn primary" type="submit">入潜邸玉牒</button>
    </form>
  `);
  document.querySelector("#oldChildForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const age = Math.max(0, Number.parseInt(data.age, 10) || 0);
    const child = addChild(state, {
      name: data.name.trim() || childName,
      gender: data.gender,
      motherId: mother.id,
      born: state.year - age,
      label: childLabel(mother, state.year - age),
      title: data.title.trim() || "未封",
      ageAtRecord: age,
      ageRecordYear: state.year,
      source: "潜邸",
    });
    child.history.push(`${yearName()} 录入潜邸子嗣，时年${age}岁`);
    mother.history.push(`${yearName()} 录入潜邸子嗣${child.gender}${child.name}`);
    record(state, `录入${consortName(mother)}潜邸子嗣${child.gender}${child.name}，时年${age}岁。`);
    closeModal();
    render();
  });
}

function openPersonNote(person, title) {
  showModal(title, `
    <form class="form-grid note-form" id="personNoteForm">
      <div class="note-paper">
        <label>纪年</label>
        <input type="number" name="year" min="0" value="${esc(state.year)}" />
        <label>档案札记</label>
        <textarea name="text" maxlength="160" required placeholder="可写嘉奖、失德、协理六宫、家族封赏、病中侍奉、身后追思等。"></textarea>
      </div>
      <button class="form-btn primary" type="submit">写入档案</button>
    </form>
  `);
  document.querySelector("#personNoteForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const year = cleanYear(data.year);
    const text = data.text.trim();
    person.history.push(`${yearName(state, year)} ${text}`);
    record(state, `${person.name}${text}。`, year);
    closeModal();
    render();
  });
}

function openTitleChange() {
  const candidates = activePeople();
  if (!candidates.length) return toast("暂无可改封号人选");
  choosePerson("改赐封号", candidates, openTitleEditor);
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
  choosePerson("晋位", candidates, openPromotePerson);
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
        .filter((child) => child.motherId === person.id)
        .forEach((child) => {
          child.label = "继嫡";
          child.history.push(`${yearName(state, year)} 生母扶正为继后，改记嫡出`);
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
  choosePerson("降位", candidates, openDemotePerson);
}

function openCold() {
  const candidates = activePeople();
  if (!candidates.length) return toast("暂无可入冷宫人选");
  choosePerson("打入冷宫", candidates, openColdPerson);
}

function openPardon() {
  const candidates = coldPeople();
  if (!candidates.length) return toast("冷宫无人");
  choosePerson("复位复宠", candidates, openPardonPerson);
}

function openDeath() {
  const candidates = activePeople();
  if (!candidates.length) return toast("暂无在位嫔妃");
  choosePerson("去世", candidates, openDeathPerson);
}

function openPosthumous() {
  const candidates = deadPeople();
  if (!candidates.length) return toast("已故档无人");
  choosePerson("死后追封", candidates, openPosthumousPerson);
}

function openBirth() {
  const mothers = activePeople();
  if (!mothers.length) return toast("后宫无人");
  choosePerson("选择侍寝嫔妃", mothers, visitConsort);
}

function childLabel(mother, born) {
  if (mother.status === "active" && mother.rank === "皇后") {
    if (mother.queenType === "元后") return "元嫡";
    if (mother.queenType === "继后") return "继嫡";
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
      const id = Number(button.dataset.child);
      const heir = state.children.find((child) => child.id === id);
      setHeir(heir);
    });
  });
}

function setHeir(heir) {
  if (heir.gender !== "皇子") return toast("只有皇子可立储");
  if (isChildDead(heir)) return toast("已故皇子不可立储");
  state.children.forEach((child) => {
    child.heir = child.id === heir.id;
  });
  heir.title = "皇太子";
  heir.history.push(`${yearName()} 册立皇太子`);
  record(state, `册立${heir.name}为皇太子，不以嫡庶长幼为限。`);
  closeModal();
  render();
}

function openChildTitleEditor(child) {
  const titles = child.gender === "皇子" ? PRINCE_TITLES : PRINCESS_TITLES;
  showModal("升降封爵", `
    <form class="form-grid" id="childTitleForm">
      <div class="field"><label>爵位封号</label><select name="title">${titles.map((item) => option(item, item === child.title)).join("")}</select></div>
      <div class="field"><label>纪年</label><input type="number" name="year" min="0" value="${esc(state.year)}" /></div>
      <button class="form-btn primary" type="submit">更新</button>
    </form>
  `);
  document.querySelector("#childTitleForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const year = cleanYear(data.year);
    const oldTitle = child.title;
    child.title = data.title;
    child.history.push(`${yearName(state, year)} 由${oldTitle}改封${data.title}`);
    record(state, `${child.name}由${oldTitle}改封${data.title}。`, year);
    closeModal();
    render();
  });
}

function openChildMarriage(child) {
  showModal("婚姻记录", `
    <form class="form-grid" id="childMarriageForm">
      <div class="field"><label>婚姻</label><input name="marriage" value="${esc(child.marriage || "")}" maxlength="20" placeholder="如：尚驸马裴氏 / 纳王妃崔氏" /></div>
      <div class="field"><label>纪年</label><input type="number" name="year" min="0" value="${esc(state.year)}" /></div>
      <button class="form-btn primary" type="submit">写入玉牒</button>
    </form>
  `);
  document.querySelector("#childMarriageForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const year = cleanYear(data.year);
    child.marriage = data.marriage.trim();
    child.history.push(`${yearName(state, year)} 婚姻：${child.marriage || "未记"}`);
    record(state, `${child.name}婚姻记录：${child.marriage || "未记"}。`, year);
    closeModal();
    render();
  });
}

function openChildDeath(child) {
  showModal("子嗣去世", `
    <form class="form-grid" id="childDeathForm">
      <div class="field"><label>去世纪年</label><input type="number" name="year" min="0" value="${esc(state.year)}" /></div>
      <div class="field"><label>原因</label><input name="reason" value="病逝" maxlength="12" /></div>
      <button class="form-btn primary" type="submit">记为已故</button>
    </form>
  `);
  document.querySelector("#childDeathForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const year = cleanYear(data.year);
    child.status = "已故";
    child.deathYear = year;
    child.deathReason = data.reason.trim() || "病逝";
    child.heir = false;
    child.history.push(`${yearName(state, year)} ${child.deathReason}`);
    record(state, `${child.name}去世，原因：${child.deathReason}。`, year);
    closeModal();
    render();
  });
}

function openChildPosthumous(child) {
  const titles = child.gender === "皇子" ? PRINCE_TITLES.filter((item) => item !== "未封") : PRINCESS_TITLES.filter((item) => item !== "未封");
  showModal("子嗣追封", `
    <form class="form-grid" id="childPosthumousForm">
      <div class="field"><label>追封</label><select name="posthumous">${titles.map((item) => option(item, item === (child.posthumous || child.title))).join("")}</select></div>
      <div class="field"><label>纪年</label><input type="number" name="year" min="0" value="${esc(state.year)}" /></div>
      <button class="form-btn primary" type="submit">更新追封</button>
    </form>
  `);
  document.querySelector("#childPosthumousForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const year = cleanYear(data.year);
    child.posthumous = data.posthumous;
    child.title = data.posthumous;
    child.history.push(`${yearName(state, year)} 追封${data.posthumous}`);
    record(state, `${child.name}追封${data.posthumous}。`, year);
    closeModal();
    render();
  });
}

function openChildNote(child, title) {
  showModal(title, `
    <form class="form-grid note-form" id="childNoteForm">
      <div class="note-paper">
        <label>纪年</label>
        <input type="number" name="year" min="0" value="${esc(state.year)}" />
        <label>玉牒札记</label>
        <textarea name="text" maxlength="160" required placeholder="可写开府、参政、出征、婚配、夺嫡、获罪、圈禁、身后追封等。"></textarea>
      </div>
      <button class="form-btn primary" type="submit">写入玉牒</button>
    </form>
  `);
  document.querySelector("#childNoteForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const year = cleanYear(data.year);
    const text = data.text.trim();
    child.history.push(`${yearName(state, year)} ${text}`);
    record(state, `${child.name}${text}。`, year);
    closeModal();
    render();
  });
}

function openChildTitle() {
  if (!state.children.length) return toast("玉牒无人");
  chooseChild("封爵赐号", state.children, openChildTitleEditor);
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
        child.status = "已故";
        child.deathYear = year;
        child.deathReason = data.type;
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
  choosePerson(title, candidates, (person) => openPersonNote(person, title));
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
      <small>${esc(person.rank)} · ${esc(personAgeText(person))}</small>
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
      <small>${Number.isFinite(rank.cap) ? `定额 ${rankOccupants(rank.name).length}/${rank.cap}` : "无定额"}</small>
    </button>
  `).join(""));
  els.modalBody.querySelectorAll("[data-rank]").forEach((button) => {
    button.addEventListener("click", () => onChoose(button.dataset.rank));
  });
}

function advanceYear() {
  changeYear(1, true);
}

function changeYear(delta, writeLog = false) {
  state.year = Math.max(1, Number(state.year || 1) + delta);
  if (writeLog) record(state, `${yearName()} 新岁开笔。`);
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
els.yearMinusBtn.addEventListener("click", () => changeYear(-1));
els.yearPlusBtn.addEventListener("click", () => changeYear(1));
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
