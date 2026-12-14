import express from "express";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const { MONGO_URI, JWT_SECRET } = process.env;
if (!MONGO_URI || !JWT_SECRET) throw new Error("Set MONGO_URI and JWT_SECRET in .env");

const User = mongoose.model("User", new mongoose.Schema({
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true },
}));
const Task = mongoose.model("Task", new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, required: true },
  title: { type: String, required: true, trim: true },
  done: { type: Boolean, default: false },
}));

const app = express();
app.use(express.json());

const sign = user => jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: "1d" });

// Register and login
app.post("/api/register", async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== "string" || !email.includes("@") || typeof password !== "string" || password.length < 8)
    return res.status(400).json({ error: "Enter a valid email and a password of 8+ characters" });
  const clean = email.trim().toLowerCase();
  if (await User.exists({ email: clean })) return res.status(409).json({ error: "Email already registered" });
  const user = await User.create({ email: clean, password: await bcrypt.hash(password, 10) });
  res.status(201).json({ token: sign(user) });
});
app.post("/api/login", async (req, res) => {
  const { email, password } = req.body ?? {};
  const user = typeof email === "string" && await User.findOne({ email: email.trim().toLowerCase() });
  if (!user || typeof password !== "string" || !(await bcrypt.compare(password, user.password)))
    return res.status(401).json({ error: "Wrong email or password" });
  res.json({ token: sign(user) });
});

// Everything under /api/tasks needs a valid token
app.use("/api/tasks", (req, res, next) => {
  try {
    req.userId = jwt.verify(req.headers.authorization?.split(" ")[1], JWT_SECRET).id;
    next();
  } catch {
    res.status(401).json({ error: "Please log in" });
  }
});

// CRUD, always limited to the logged-in user's tasks
app.get("/api/tasks", async (req, res) => res.json(await Task.find({ user: req.userId })));
app.post("/api/tasks", async (req, res) =>
  res.status(201).json(await Task.create({ title: req.body?.title, user: req.userId })));
app.put("/api/tasks/:id", async (req, res) => {
  const { title, done } = req.body ?? {};
  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, user: req.userId }, { title, done }, { new: true, runValidators: true });
  task ? res.json(task) : res.status(404).json({ error: "Task not found" });
});
app.delete("/api/tasks/:id", async (req, res) => {
  const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.userId });
  task ? res.sendStatus(204) : res.status(404).json({ error: "Task not found" });
});

app.use((err, req, res, next) => res.status(400).json({ error: "Request failed" }));

await mongoose.connect(MONGO_URI);
app.listen(5000, () => console.log("API on http://localhost:5000"));
