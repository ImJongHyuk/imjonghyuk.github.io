import { highlightSearchTerm } from "./highlight-search-term.js";

document.addEventListener("DOMContentLoaded", () => {
  const controls = document.getElementById("bibsearch-controls");
  const input = document.getElementById("bibsearch");
  const clear = document.getElementById("bibsearch-clear");
  const status = document.getElementById("bibsearch-status");
  const listSelector = ".publications ol.bibliography";
  const itemSelector = `${listSelector} > li`;
  const lists = document.querySelectorAll(listSelector);
  const items = document.querySelectorAll(itemSelector);
  const years = document.querySelectorAll(".publications h2.bibliography");

  const filterItems = () => {
    const searchTerm = input.value.trim().toLowerCase();
    const canHighlight = Boolean(CSS.highlights);
    const nonMatching = canHighlight ? new Set(highlightSearchTerm({ search: searchTerm, selector: itemSelector })) : null;
    let matches = 0;

    for (const item of items) {
      const match = nonMatching ? !nonMatching.has(item) : item.textContent.toLowerCase().includes(searchTerm);
      item.classList.toggle("unloaded", !match);
      matches += Number(match);
    }

    for (const list of lists) {
      const empty = !list.querySelector(":scope > li:not(.unloaded)");
      list.classList.toggle("unloaded", empty);
      const heading = list.previousElementSibling;
      if (heading && heading.tagName === "H3") {
        heading.classList.toggle("unloaded", empty);
      }
    }

    for (const year of years) {
      let sibling = year.nextElementSibling;
      while (sibling && sibling.tagName !== "H2" && !sibling.matches("ol.bibliography:not(.unloaded)")) {
        sibling = sibling.nextElementSibling;
      }
      year.classList.toggle("unloaded", !sibling || sibling.tagName === "H2");
    }

    status.textContent = matches === 1 ? "1 result" : `${matches} results`;
    clear.hidden = !input.value;
  };

  const hashFilter = () => {
    const hash = window.location.hash.slice(1);
    try {
      const decoded = decodeURIComponent(hash);
      return document.getElementById(decoded) ? "" : decoded;
    } catch (error) {
      return hash;
    }
  };

  let timeoutId;
  const updateInputField = () => {
    clearTimeout(timeoutId);
    input.value = hashFilter();
    filterItems();
  };

  input.addEventListener("input", () => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(filterItems, 300);
  });

  clear.addEventListener("click", () => {
    clearTimeout(timeoutId);
    input.value = "";
    if (hashFilter()) {
      history.replaceState(history.state, "", window.location.pathname + window.location.search);
    }
    filterItems();
    input.focus();
  });

  window.addEventListener("hashchange", updateInputField);
  controls.hidden = false;
  updateInputField();
});
