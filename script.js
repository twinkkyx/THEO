const poets = [
  {
    id: "dickinson",
    name: "Emily Dickinson",
    accent: "#7a3cff",
    description: "Compressed lightning, slant rhyme, and charged silence.",
    tone: "elliptic precision",
    advice:
      "Cut toward the nerve. Let one image hold back more than it explains, and allow the dash or break to become a door the reader must open.",
    move: "Try ending two lines before the thought feels complete."
  },
  {
    id: "neruda",
    name: "Pablo Neruda",
    accent: "#f26a21",
    description: "Lush material detail, appetite, politics, and elemental music.",
    tone: "sensual abundance",
    advice:
      "Let the object become oceanic. Give it heat, salt, metal, fruit, and history until the image can no longer stay merely decorative.",
    move: "Add one tactile image that belongs to the body, not the idea."
  },
  {
    id: "angelou",
    name: "Maya Angelou",
    accent: "#9b5cff",
    description: "Public courage, lift, rhythm, and declarative selfhood.",
    tone: "resilient music",
    advice:
      "Find the line where the speaker stops asking permission. Strengthen that turn with a clearer verb and a cadence someone could speak aloud.",
    move: "Read the final stanza out loud and make one line more upright."
  },
  {
    id: "rumi",
    name: "Rumi",
    accent: "#d95f18",
    description: "Mystical address, paradox, longing, and sudden spiritual opening.",
    tone: "ecstatic invitation",
    advice:
      "Let the literal scene become a threshold. Ask what the image is secretly calling toward, then answer with wonder instead of explanation.",
    move: "Introduce one question that widens the poem rather than solving it."
  },
  {
    id: "plath",
    name: "Sylvia Plath",
    accent: "#6d28d9",
    description: "Volcanic metaphor, pressure, psychological edge, and sonic control.",
    tone: "incandescent pressure",
    advice:
      "Sharpen the metaphor until it risks discomfort. Replace any safe adjective with a concrete threat, tool, animal, or color.",
    move: "Swap one abstract feeling for a startling physical object."
  },
  {
    id: "tagore",
    name: "Rabindranath Tagore",
    accent: "#ef7b2d",
    description: "Spiritual lyricism, nature, human tenderness, and luminous song.",
    tone: "luminous tenderness",
    advice:
      "Give the poem more breath. Let the natural image carry the emotional argument with gentleness and a sense of arrival.",
    move: "Add a quiet image of light, weather, or distance near the turn."
  }
];

const sampleOpening = [
  {
    from: "Theo",
    text:
      "Choose a poet identity, paste a draft, and Theo will simulate a fine-tuned response while updating your poetry fingerprint."
  }
];

let activePoet = poets[0];
let activeBlend = [];
let activeThreadId = poets[0].id;
let chats = {};
let profile = {
  consultations: 0,
  imageDensity: 36,
  emotionalCharge: 42,
  sonicRisk: 28,
  compression: 31,
  recurringMotifs: ["rain", "thresholds", "fruit", "city light"],
  fingerprintNotes: [
    "You tend to begin with a visual scene, then pivot toward interior weather.",
    "Your strongest drafts use concrete objects as emotional pressure points."
  ]
};

const loginScreen = document.querySelector("#loginScreen");
const workspace = document.querySelector("#workspace");
const loginForm = document.querySelector("#loginForm");
const identityGrid = document.querySelector("#identityGrid");
const blendOptions = document.querySelector("#blendOptions");
const blendButton = document.querySelector("#blendButton");
const activePoetName = document.querySelector("#activePoetName");
const activePoetDescription = document.querySelector("#activePoetDescription");
const modelStatus = document.querySelector("#modelStatus");
const chatWindow = document.querySelector("#chatWindow");
const composerForm = document.querySelector("#composerForm");
const draftInput = document.querySelector("#draftInput");
const historyList = document.querySelector("#historyList");
const fingerprintButton = document.querySelector("#fingerprintButton");
const profileModal = document.querySelector("#profileModal");
const profileTitle = document.querySelector("#profileTitle");
const profileEyebrow = document.querySelector("#profileEyebrow");
const profileBody = document.querySelector("#profileBody");

function init() {
  poets.forEach((poet) => {
    chats[poet.id] = [...sampleOpening];
  });

  renderIdentities();
  renderBlendOptions();
  setActivePoet(poets[0]);
  renderHistory();
}

function renderIdentities() {
  identityGrid.innerHTML = poets
    .map(
      (poet) => `
        <button class="identity-card" type="button" data-poet="${poet.id}" style="--accent:${poet.accent}">
          <span>${poet.name}</span>
          <small>${poet.description}</small>
          <em>${poet.tone}</em>
        </button>
      `
    )
    .join("");

  identityGrid.querySelectorAll("[data-poet]").forEach((button) => {
    button.addEventListener("click", () => {
      const poet = poets.find((item) => item.id === button.dataset.poet);
      activeBlend = [];
      setActivePoet(poet);
      renderBlendOptions();
    });
  });
}

function renderBlendOptions() {
  blendOptions.innerHTML = poets
    .map(
      (poet) => `
        <label class="${activeBlend.includes(poet.id) ? "selected" : ""}">
          <input type="checkbox" value="${poet.id}" ${activeBlend.includes(poet.id) ? "checked" : ""} />
          ${poet.name.split(" ").at(-1)}
        </label>
      `
    )
    .join("");

  blendOptions.querySelectorAll("input").forEach((input) => {
    input.addEventListener("change", () => {
      activeBlend = Array.from(blendOptions.querySelectorAll("input:checked")).map((item) => item.value);
      renderBlendOptions();
    });
  });
}

function setActivePoet(poet) {
  activePoet = poet;
  activeThreadId = poet.id;
  document.querySelectorAll(".identity-card").forEach((card) => {
    card.classList.toggle("active", card.dataset.poet === poet.id);
  });

  activePoetName.textContent = poet.name;
  activePoetDescription.textContent = poet.description;
  modelStatus.textContent = `identity.fetch("${poet.id}")`;
  ensureChat(poet.id);
  renderChat(poet.id);
}

function renderChat(poetId) {
  ensureChat(poetId);
  chatWindow.innerHTML = chats[poetId]
    .map(
      (message) => `
        <article class="message ${message.from === "You" ? "user-message" : "ai-message"}">
          <strong>${escapeHtml(message.from)}</strong>
          <p>${escapeHtml(message.text)}</p>
        </article>
      `
    )
    .join("");
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

function renderHistory() {
  const poetGroups = poets.map((poet) => historyGroup(poet.id, poet));
  const blendGroups = Object.keys(chats)
    .filter((key) => key.startsWith("blend:"))
    .map((key) => historyGroup(key, getBlendAdvisor(key)));

  historyList.innerHTML = [...poetGroups, ...blendGroups].join("");

  historyList.querySelectorAll("[data-history-key]").forEach((button) => {
    button.addEventListener("click", () => {
      const key = button.dataset.historyKey;
      const advisor = key.startsWith("blend:")
        ? getBlendAdvisor(key)
        : poets.find((item) => item.id === key);
      showAdvisorPersonalization(advisor, guidanceMessages(key).length);
    });
  });
}

function historyGroup(key, advisor) {
  const count = guidanceMessages(key).length;
  const personalization = getPersonalization(advisor, count);

  return `
    <section class="history-group">
      <button type="button" data-history-key="${key}">
        <span>${advisor.name}</span>
        <small>${count} guidance ${count === 1 ? "thread" : "threads"}</small>
      </button>
      <p>${personalization.short}</p>
    </section>
  `;
}

function guidanceMessages(key) {
  ensureChat(key);
  return chats[key].filter(
    (message) => message.from !== "Theo" && message.from !== "You" && !message.from.includes("API")
  );
}

function getPersonalization(poet, count) {
  const tuned = Math.min(94, 24 + count * 18 + profile.consultations * 5);
  return {
    tuned,
    short:
      count === 0
        ? "Awaiting your first draft to tune this clone."
        : `${tuned}% adapted to your motifs, line pressure, and revision history.`,
    details: [
      `${poet.name} now weights your recurring motifs (${profile.recurringMotifs.slice(0, 3).join(", ")}) before composing notes.`,
      `Theo is matching ${poet.tone} against your current compression score of ${profile.compression}%.`,
      "Guidance is being diversified with a larger annotated corpus so the response avoids generic workshop language."
    ]
  };
}

function generateAdvice(draft, selectedPoets, advisorName) {
  const words = draft.trim().split(/\s+/).filter(Boolean);
  const hasQuestion = draft.includes("?");
  const hasLineBreaks = draft.includes("\n");
  const primaryMoves = selectedPoets.map((poet) => poet.move).join(" ");
  const tonalBlend = selectedPoets.map((poet) => poet.tone).join(", ");

  const structureNote = hasLineBreaks
    ? "The lineation already gives Theo something to score; tighten the break before the most charged noun."
    : "Break this prose-draft into short stanzas so the emotional turns become visible.";
  const inquiryNote = hasQuestion
    ? "Keep the question, but make the image after it answer indirectly."
    : "Consider adding one question near the hinge of the poem to create lift.";

  return {
    from: advisorName,
    text: `API simulation complete: ${words.length} tokens analyzed against ${selectedPoets.length} identity vector${
      selectedPoets.length > 1 ? "s" : ""
    }. In a ${tonalBlend} register: ${selectedPoets[0].advice} ${structureNote} ${inquiryNote} ${primaryMoves}`
  };
}

function updateProfile(draft) {
  const wordCount = draft.trim().split(/\s+/).filter(Boolean).length;
  const vividTerms = ["orange", "rain", "body", "light", "dark", "garden", "city", "salt", "fire", "door"];
  const vividHits = vividTerms.filter((term) => draft.toLowerCase().includes(term));
  const punctuationCharge = (draft.match(/[!?;:-]/g) || []).length;

  profile.consultations += 1;
  profile.imageDensity = clamp(profile.imageDensity + vividHits.length * 5 + 2, 0, 100);
  profile.emotionalCharge = clamp(profile.emotionalCharge + punctuationCharge * 3 + 3, 0, 100);
  profile.sonicRisk = clamp(profile.sonicRisk + (draft.match(/\b\w*ing\b/g) || []).length * 2 + 4, 0, 100);
  profile.compression = clamp(profile.compression + (wordCount < 60 ? 7 : 3), 0, 100);

  vividHits.slice(0, 2).forEach((term) => {
    if (!profile.recurringMotifs.includes(term)) {
      profile.recurringMotifs.unshift(term);
    }
  });
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function ensureChat(key) {
  if (!chats[key]) {
    chats[key] = [...sampleOpening];
  }
}

function getBlendKey(ids = activeBlend) {
  return `blend:${ids.join("+")}`;
}

function getBlendAdvisor(key = getBlendKey()) {
  const ids = key.replace("blend:", "").split("+").filter(Boolean);
  const selectedPoets = ids.map((id) => poets.find((poet) => poet.id === id)).filter(Boolean);
  const shortNames = selectedPoets.map((poet) => poet.name.split(" ").at(-1));

  return {
    id: key,
    name: shortNames.join(" + "),
    tone: selectedPoets.map((poet) => poet.tone).join(", "),
    description: "Dynamic guidance blended from multiple poet personality vectors."
  };
}

function getCurrentAdvisor() {
  return activeThreadId.startsWith("blend:") ? getBlendAdvisor(activeThreadId) : activePoet;
}

function getCurrentPoets() {
  if (!activeThreadId.startsWith("blend:")) {
    return [activePoet];
  }

  return activeThreadId
    .replace("blend:", "")
    .split("+")
    .map((id) => poets.find((poet) => poet.id === id))
    .filter(Boolean);
}

function escapeHtml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function showAdvisorPersonalization(advisor, count) {
  const personalization = getPersonalization(advisor, count);

  profileEyebrow.textContent = "Poet identity adaptation";
  profileTitle.textContent = advisor.name;
  profileBody.innerHTML = `
    <div class="personalization-score" style="--score:${personalization.tuned}%">
      <span>${personalization.tuned}%</span>
      <small>personalized for you</small>
    </div>
    <div class="insight-list">
      ${personalization.details.map((detail) => `<p>${detail}</p>`).join("")}
    </div>
  `;
  openModal();
}

function showFingerprint() {
  profileEyebrow.textContent = "Poetry fingerprint";
  profileTitle.textContent = "Your poetry identity";
  profileBody.innerHTML = `
    <div class="metric-grid">
      ${metric("Image density", profile.imageDensity)}
      ${metric("Emotional charge", profile.emotionalCharge)}
      ${metric("Sonic risk", profile.sonicRisk)}
      ${metric("Compression", profile.compression)}
    </div>
    <div class="motif-cloud">
      ${profile.recurringMotifs.slice(0, 8).map((motif) => `<span>${motif}</span>`).join("")}
    </div>
    <div class="insight-list">
      ${profile.fingerprintNotes.map((note) => `<p>${note}</p>`).join("")}
      <p>${profile.consultations} consultation${profile.consultations === 1 ? "" : "s"} synced to the Theo personalization layer.</p>
    </div>
  `;
  openModal();
}

function metric(label, value) {
  return `
    <div class="metric">
      <strong>${value}%</strong>
      <span>${label}</span>
      <i><b style="width:${value}%"></b></i>
    </div>
  `;
}

function openModal() {
  profileModal.classList.remove("hidden");
}

function closeModal() {
  profileModal.classList.add("hidden");
}

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  loginScreen.classList.add("hidden");
  workspace.classList.remove("hidden");
  draftInput.focus();
});

blendButton.addEventListener("click", () => {
  if (activeBlend.length < 2) {
    activeBlend = ["dickinson", "neruda", "plath"];
    renderBlendOptions();
  }

  const advisor = getBlendAdvisor();
  activeThreadId = getBlendKey();
  ensureChat(activeThreadId);
  document.querySelectorAll(".identity-card").forEach((card) => card.classList.remove("active"));
  activePoetName.textContent = advisor.name;
  activePoetDescription.textContent = advisor.description;
  modelStatus.textContent = `blend.compose([${activeBlend.map((id) => `"${id}"`).join(", ")}])`;
  renderChat(activeThreadId);
  renderHistory();
});

composerForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const draft = draftInput.value.trim();
  if (!draft) return;

  const targetId = activeThreadId;
  const advisor = getCurrentAdvisor();
  const selectedPoets = getCurrentPoets();
  const userMessage = { from: "You", text: draft };
  ensureChat(targetId);
  chats[targetId].push(userMessage);
  renderChat(targetId);
  draftInput.value = "";

  const loadingMessage = { from: `${advisor.name} API`, text: "Analyzing draft vectors..." };
  chats[targetId].push(loadingMessage);
  renderChat(targetId);

  window.setTimeout(() => {
    chats[targetId].pop();
    const advice = generateAdvice(draft, selectedPoets, advisor.name);
    chats[targetId].push(advice);
    updateProfile(draft);
    renderChat(targetId);
    renderHistory();
  }, 750);
});

fingerprintButton.addEventListener("click", showFingerprint);

profileModal.addEventListener("click", (event) => {
  if (event.target === profileModal || event.target.matches("[data-close-modal]")) {
    closeModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeModal();
  }
});

init();
