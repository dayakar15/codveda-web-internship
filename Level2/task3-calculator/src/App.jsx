import { useState } from "react";
import Button from "./Button.jsx";

const keys = ["7","8","9","÷","4","5","6","×","1","2","3","-","C","0",".","+","="];
const ops = {
  "+": (a, b) => a + b,
  "-": (a, b) => a - b,
  "×": (a, b) => a * b,
  "÷": (a, b) => (b === 0 ? NaN : a / b),
};
const start = { display: "0", first: null, op: null, fresh: true };

function result({ first, op, display }) {
  const n = ops[op](first, Number(display));
  return Number.isFinite(n) ? String(Number(n.toPrecision(12))) : "Error";
}

function next(s, key) {
  if (key === "C") return start;
  if (s.display === "Error") s = start;
  if (/\d/.test(key))
    return { ...s, display: s.fresh || s.display === "0" ? key : s.display + key, fresh: false };
  if (key === ".") {
    if (s.fresh) return { ...s, display: "0.", fresh: false };
    return s.display.includes(".") ? s : { ...s, display: s.display + "." };
  }
  const value = s.op && !s.fresh ? result(s) : s.display;
  if (key === "=") return { ...start, display: s.op ? value : s.display };
  return { display: value, first: Number(value), op: key, fresh: true };
}

export default function App() {
  const [state, setState] = useState(start);
  const press = key => setState(s => next(s, key));
  return (
    <main>
      <output>{state.display}</output>
      <div className="keys">
        {keys.map(k => <Button key={k} label={k} onPress={press} />)}
      </div>
    </main>
  );
}
