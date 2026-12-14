import { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";

async function api(path, method = "GET", body) {
  const res = await fetch("/api" + path, {
    method,
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + localStorage.getItem("token") },
    body: body && JSON.stringify(body),
  });
  const data = res.status === 204 ? null : await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

function Login({ onLogin }) {
  const [error, setError] = useState("");
  async function submit(e) {
    e.preventDefault();
    const action = e.nativeEvent.submitter.value;
    try {
      const { token } = await api("/" + action, "POST", Object.fromEntries(new FormData(e.target)));
      localStorage.setItem("token", token);
      onLogin();
    } catch (err) { setError(err.message); }
  }
  return (
    <form onSubmit={submit}>
      <h1>Task Manager</h1>
      <input name="email" type="email" placeholder="Email" required />
      <input name="password" type="password" placeholder="Password" required />
      <button value="login">Log in</button>
      <button value="register">Register</button>
      <p>{error}</p>
    </form>
  );
}

function Tasks({ onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState("");
  const load = () => api("/tasks").then(setTasks).catch(e => setError(e.message));
  useEffect(() => { load(); }, []);
  const change = (...args) => api(...args).then(load).catch(e => setError(e.message));

  function add(e) {
    e.preventDefault();
    change("/tasks", "POST", { title: new FormData(e.target).get("title") });
    e.target.reset();
  }
  function edit(t) {
    const title = prompt("Edit task", t.title);
    if (title?.trim()) change("/tasks/" + t._id, "PUT", { title });
  }
  return (
    <>
      <button onClick={() => { localStorage.removeItem("token"); onLogout(); }}>Log out</button>
      <form onSubmit={add}><input name="title" placeholder="New task" required /><button>Add</button></form>
      <p>{error}</p>
      <ul>
        {tasks.map(t => (
          <li key={t._id}>
            <input type="checkbox" checked={t.done} onChange={() => change("/tasks/" + t._id, "PUT", { done: !t.done })} />
            {t.title}
            <button onClick={() => edit(t)}>Edit</button>
            <button onClick={() => change("/tasks/" + t._id, "DELETE")}>Delete</button>
          </li>
        ))}
      </ul>
    </>
  );
}

function App() {
  const [loggedIn, setLoggedIn] = useState(!!localStorage.getItem("token"));
  return loggedIn ? <Tasks onLogout={() => setLoggedIn(false)} /> : <Login onLogin={() => setLoggedIn(true)} />;
}

createRoot(document.getElementById("root")).render(<App />);
