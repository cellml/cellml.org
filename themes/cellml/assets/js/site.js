// Light/dark switch and the small-screen menu.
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
