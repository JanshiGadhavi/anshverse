
/* ==========================================
   ANSHVERSE LOVE BANK — ATM ENGINE
========================================== */

const atmCards = {
  miss: {
    title: "A little reminder.",
    icon: "💌",
    message: "Hey you. Yes, you. I know the distance is annoying and I wish I could magically appear beside you right now. But until then, remember that somewhere, someone is thinking about you, rooting for you and choosing you. You're loved. More than you know.",
    tag: "TRANSACTION: LOVE DELIVERED"
  },

  hug: {
    title: "HUG WITHDRAWAL APPROVED.",
    icon: "🫂",
    message: "You have successfully withdrawn 999999 virtual hugs. Please collect them immediately. Warning: this withdrawal comes with forehead kisses, cheek squishes and absolutely no expiry date.",
    tag: "BALANCE: UNLIMITED HUGS"
  },

  date: {
    title: "YOUR NEXT DATE.",
    icon: "🎟️",
    message: "DATE MISSION: Get dressed, pick a place, eat something delicious, take the most random pictures and spend the entire day making memories. The only rule? No checking the time because we have all the time in the world.",
    tag: "STATUS: DATE PENDING"
  },

  emergency: {
    title: "EMERGENCY PROTOCOL.",
    icon: "🚨",
    message: "First, breathe. Unclench your jaw. Drink some water. Whatever happened today does not define you. You don't have to solve everything right now. Call me, text me, yap to me or simply sit with me. You don't have to handle every bad day alone.",
    tag: "EMERGENCY CONTACT: YOUR PERSON"
  },

  future: {
    title: "FUTURE US LOADING...",
    icon: "🏡",
    message: "Imagine a random Sunday. No countdowns, no network issues, no saying goodbye after a few hours. Just us, food, music, silly arguments about what to watch and a home that feels like our favourite place. That's the plan. One day at a time.",
    tag: "DESTINATION: TOGETHER"
  },

  chaos: {
    title: "YOUR RANDOM MISSION.",
    icon: "🎲",
    message: "MISSION UNLOCKED: Send me the most ridiculous picture in your gallery. You have 60 seconds. No deleting, no excuses. I will be judging your camera roll.",
    tag: "DIFFICULTY: CHAOTIC"
  }
};

let lastCardId = null;
let selectedCardId = null;

const customStorageKey = "anshverseCustomATM";
const transactionStorageKey = "anshverseATMTransactions";

function getCustomCards() {
  try {
    return JSON.parse(localStorage.getItem(customStorageKey)) || [];
  } catch {
    return [];
  }
}

function getTransactions() {
  try {
    return JSON.parse(localStorage.getItem(transactionStorageKey)) || 0;
  } catch {
    return 0;
  }
}

function saveTransaction() {
  const total = getTransactions() + 1;
  localStorage.setItem(transactionStorageKey, JSON.stringify(total));
  updateBalance();
}

function updateBalance() {
  const balance = document.getElementById("balance");
  if (balance) {
    balance.textContent = getTransactions();
  }
}

/* ==========================================
   INSERT CARD
========================================== */

function insertCard(id) {
  let card = atmCards[id];

  if (!card) {
    card = getCustomCards().find(item => item.id === id);
  }

  if (!card) return;

  selectedCardId = id;
  lastCardId = id;

  document.querySelectorAll(".bank-card").forEach(button => {
    button.classList.remove("selected");
  });

  const screen = document.getElementById("atmScreen");

  screen.innerHTML = `
    <div class="screen-icon">💳</div>
    <h3>Processing your card...</h3>
    <p>Please wait. The Love Bank is preparing something for you.</p>
    <div class="screen-tag">AUTHENTICATING LOVE...</div>
  `;

  screen.classList.remove("processing");
  void screen.offsetWidth;
  screen.classList.add("processing");

  setTimeout(() => {
    screen.innerHTML = `
      <div class="screen-icon">${escapeHTML(card.icon || "💌")}</div>
      <h3>${escapeHTML(card.title)}</h3>
      <p>${escapeHTML(card.message)}</p>
      <div class="screen-tag">${escapeHTML(card.tag || "TRANSACTION: SUCCESSFUL")}</div>
    `;

    screen.classList.remove("processing");
    void screen.offsetWidth;
    screen.classList.add("processing");

    saveTransaction();

  }, 850);
}

/* ==========================================
   REPEAT AND EJECT
========================================== */

function withdrawAgain() {
  if (!lastCardId) {
    const screen = document.getElementById("atmScreen");
    screen.innerHTML = `
      <div class="screen-icon">👀</div>
      <h3>Nothing to withdraw!</h3>
      <p>Choose a card first. The bank cannot read minds. Yet.</p>
    `;
    return;
  }

  insertCard(lastCardId);
}

function ejectCard() {
  selectedCardId = null;

  const screen = document.getElementById("atmScreen");

  screen.innerHTML = `
    <div class="screen-icon">💳</div>
    <h3>Card ejected!</h3>
    <p>Your card is safe. Come back whenever you need a little something.</p>
    <div class="screen-tag">THANK YOU FOR BANKING WITH US</div>
  `;

  document.querySelectorAll(".bank-card").forEach(button => {
    button.classList.remove("selected");
  });
}

/* ==========================================
   CUSTOM CARDS
========================================== */

document.getElementById("customCardForm").addEventListener("submit", function(e) {
  e.preventDefault();

  const title = document.getElementById("customTitle").value.trim();
  const icon = document.getElementById("customEmoji").value.trim() || "💌";
  const message = document.getElementById("customMessage").value.trim();

  if (!title || !message) return;

  const customCards = getCustomCards();

  const card = {
    id: "custom_" + Date.now(),
    title,
    icon,
    message,
    tag: "PERSONAL TRANSACTION · LOVE BANK"
  };

  customCards.push(card);
  localStorage.setItem(customStorageKey, JSON.stringify(customCards));

  this.reset();
  document.getElementById("customEmoji").value = "💌";

  renderCustomCards();
});

/* ==========================================
   DISPLAY CUSTOM CARDS
========================================== */

function renderCustomCards() {
  const container = document.getElementById("customCardList");
  const customCards = getCustomCards();

  container.innerHTML = "";

  customCards.forEach(card => {
    const item = document.createElement("div");
    item.className = "custom-card-item";

    const title = document.createElement("strong");
    title.textContent = (card.icon || "💌") + " " + card.title;

    const message = document.createElement("p");
    message.textContent = card.message;

    const insertButton = document.createElement("button");
    insertButton.textContent = "INSERT CARD →";
    insertButton.addEventListener("click", () => insertCard(card.id));

    const deleteButton = document.createElement("button");
    deleteButton.textContent = "DELETE";
    deleteButton.style.marginLeft = "12px";
    deleteButton.addEventListener("click", () => deleteCustomCard(card.id));

    item.append(title, message, insertButton, deleteButton);
    container.appendChild(item);
  });
}

function deleteCustomCard(id) {
  const updated = getCustomCards().filter(card => card.id !== id);

  localStorage.setItem(customStorageKey, JSON.stringify(updated));

  if (lastCardId === id) {
    lastCardId = null;
  }

  renderCustomCards();
}

/* ==========================================
   SAFE TEXT DISPLAY
========================================== */

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

/* ==========================================
   START THE BANK
========================================== */

updateBalance();
renderCustomCards();
