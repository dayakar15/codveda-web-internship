const $ = id => document.getElementById(id);
let topic = "";

// Dropdown
function toggleMenu(open) {
  $("menu").hidden = !open;
  $("menuBtn").setAttribute("aria-expanded", open);
}
$("menuBtn").addEventListener("click", () => toggleMenu($("menu").hidden));
$("menu").addEventListener("click", e => {
  if (e.target.tagName !== "BUTTON") return;
  topic = e.target.textContent;
  $("menuBtn").textContent = topic + " ▾";
  toggleMenu(false);
});

// Form validation
function check(id, isValid, error) {
  const input = $(id);
  const ok = isValid(input.value.trim());
  input.parentElement.nextElementSibling.textContent = ok ? "" : error;
  return ok;
}
$("form").addEventListener("submit", e => {
  e.preventDefault();
  const results = [
    check("name", v => v.length >= 2, "Enter at least 2 characters."),
    check("email", v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "Enter a valid email address."),
    check("password", v => v.length >= 8, "Use at least 8 characters.")
  ];
  if (results.includes(false)) return;

  // Modal
  $("message").textContent = `Thanks, ${$("name").value.trim()}! You signed up for ${topic || "the workshop"}.`;
  $("modal").showModal();
  e.target.reset();
});
$("close").addEventListener("click", () => $("modal").close());
