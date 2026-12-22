
function loadNavigation(activePage) {
  const nav = document.getElementById("navbar");

  if (!nav) return;

  const pages = [
    ["Home", "index.html", "home"],
    ["Birthday", "birthday.html", "birthday"],
    ["Games", "games.html", "games"],
    ["Open When", "letters.html", "letters"],
    ["Timeline", "timeline.html", "timeline"],
    ["ATM", "atm.html", "atm"]
  ];

  nav.innerHTML = `
    <div class="navbar">
      <a class="logo" href="index.html">♥ ANSHVERSE</a>

      <div class="nav-links">
        ${pages.map(page => `
          <a href="${page[1]}"
             class="${activePage === page[2] ? "active" : ""}">
             ${page[0]}
          </a>
        `).join("")}
      </div>
    </div>
  `;
}

function loadFooter() {
  const footer = document.getElementById("footer");

  if (footer) {
    footer.innerHTML =
      "MADE WITH LOVE · ANSHVERSE · EST. 2026";
  }
}
