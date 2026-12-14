const form = document.getElementById("form");
const input = document.getElementById("input");
const list = document.getElementById("list");

// Load saved tasks
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

// Save to local storage, then redraw
function update() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
  list.innerHTML = "";
  tasks.forEach((task, i) => {
    const li = document.createElement("li");
    li.className = task.done ? "done" : "";

    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = task.done;
    box.onchange = () => { task.done = box.checked; update(); };

    const text = document.createElement("span");
    text.textContent = task.text;

    li.append(box, text,
      button("Edit", () => {
        const value = prompt("Edit task", task.text);
        if (value && value.trim()) { task.text = value.trim(); update(); }
      }),
      button("Delete", () => { tasks.splice(i, 1); update(); }));
    list.append(li);
  });
}

function button(label, action) {
  const b = document.createElement("button");
  b.textContent = label;
  b.onclick = action;
  return b;
}

form.addEventListener("submit", e => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  tasks.push({ text, done: false });
  form.reset();
  update();
});

update();
