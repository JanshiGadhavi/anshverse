
const memories = [
  {
    date: "08 SEPTEMBER 2024",
    title: "The exam hall.",
    description: "Who knew that someone sitting in the same exam hall would eventually become such a big part of my life? At the time, you were just a face in the crowd. Little did I know.",
    emoji: "📝",
    tag: "THE FIRST SIGHTING",
    label: "CHAPTER 01"
  },
  {
    date: "10 APRIL 2025",
    title: "The first text.",
    description: "Six months later, we finally started talking. One message, a conversation, and a whole new chapter quietly began.",
    emoji: "💬",
    tag: "IT STARTED WITH A TEXT",
    label: "CHAPTER 02"
  },
  {
    date: "21 MAY 2025",
    title: "Officially us.",
    description: "The day we became a we. My favourite plot twist, my favourite decision, and the beginning of something I never want to stop choosing.",
    emoji: "❤️",
    tag: "THE DAY IT BECAME US",
    label: "CHAPTER 03"
  },
  {
    date: "04 NOVEMBER",
    title: "A little closer.",
    description: "That moment near the water. Holding your hand and wishing the world would pause for just a little longer. Some memories don't need a hundred pictures to stay forever.",
    emoji: "🌊",
    tag: "ONE OF MY FAVOURITES",
    label: "CHAPTER 04"
  }
];

const container = document.getElementById("timelineContainer");

function renderTimeline() {
  container.innerHTML = memories.map((memory, index) => `
    <article class="memory">
      <div class="memory-dot"></div>

      <div class="memory-card">
        <div class="memory-visual">
          ${memory.emoji}
          <small>${memory.label}</small>
        </div>

        <div class="memory-content">
          <div class="memory-date">${memory.date}</div>
          <h3>${memory.title}</h3>
          <p>${memory.description}</p>
          <span class="memory-tag">${memory.tag}</span>
        </div>
      </div>
    </article>
  `).join("");
}

renderTimeline();
