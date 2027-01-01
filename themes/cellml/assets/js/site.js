// Light/dark switch, the small-screen menu and "Report a problem" links.
(function () {
  "use strict";
  var root = document.documentElement;

  var toggle = document.querySelector(".theme-toggle");
  var system = window.matchMedia("(prefers-color-scheme: dark)");

  function systemTheme() { return system.matches ? "dark" : "light"; }
  function currentTheme() { return root.dataset.theme || systemTheme(); }
  function label() {
    var next = currentTheme() === "dark" ? "light" : "dark";
    toggle.setAttribute("aria-label", "Switch to " + next + " mode");
    toggle.title = "Switch to " + next + " mode";
  }

  toggle.addEventListener("click", function () {
    var next = currentTheme() === "dark" ? "light" : "dark";
    // Choosing what the system already uses goes back to following it
    var follow = next === systemTheme();
    if (follow) delete root.dataset.theme;
    else root.dataset.theme = next;
    try {
      if (follow) localStorage.removeItem("theme");
      else localStorage.setItem("theme", next);
    } catch (e) { /* Storage is blocked: the choice lasts for this page */ }
    label();
  });
  system.addEventListener("change", label);
  label();

  // Report the address as it is when clicked, with any #section or search
  function fillReport(event) {
    var url = new URL(event.currentTarget.href);
    url.searchParams.set("page", location.href);
    event.currentTarget.href = url.href;
  }
  document.querySelectorAll("[data-report]").forEach(function (link) {
    link.addEventListener("click", fillReport);
    link.addEventListener("auxclick", fillReport);
  });

  var menu = document.querySelector(".menu-toggle");
  function setMenu(open) { menu.setAttribute("aria-expanded", String(open)); }
  menu.addEventListener("click", function () {
    setMenu(menu.getAttribute("aria-expanded") !== "true");
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      menu.focus();
    }
  });
})();
