// ---------- CALCULATOR STATE ----------
let current = "0";     // number on screen (as text)
let previous = null;   // stored first number
let operator = null;   // + − × ÷
let fresh = false;     // true = next digit starts a new number
let lastOp = null, lastVal = null; // lets repeated "=" repeat the last operation

const display = document.getElementById("display");

// ---------- HELPERS ----------
function fmt(s) {                       // adds thousands commas
  if (s === "Error") return s;
  let [i, d] = s.split(".");
  const neg = i.startsWith("-");
  if (neg) i = i.slice(1);
  i = i.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return (neg ? "-" : "") + i + (d !== undefined ? "." + d : "");
}

function render() {
  const text = fmt(current);
  display.textContent = text;
  const n = text.length;               // shrink font for long numbers
  display.style.fontSize = n > 12 ? "2.2rem" : n > 9 ? "3rem" : n > 6 ? "4rem" : "5rem";
  document.querySelectorAll(".op[data-op]").forEach(b =>
    b.classList.toggle("active", fresh && operator === b.dataset.op));
}

function compute(a, b, op) {
  a = parseFloat(a); b = parseFloat(b);
  let r;
  if (op === "+") r = a + b;
  else if (op === "−") r = a - b;
  else if (op === "×") r = a * b;
  else if (op === "÷") { if (b === 0) return "Error"; r = a / b; }
  return String(parseFloat(r.toPrecision(12)));   // fixes 0.1 + 0.2
}

// ---------- BUTTON ACTIONS ----------
function digit(d) {
  if (current === "Error" || fresh) { current = d; fresh = false; }
  else if (current.replace(/[-.]/g, "").length < 12) current = current === "0" ? d : current + d;
}
function decimal() {
  if (current === "Error" || fresh) { current = "0."; fresh = false; }
  else if (!current.includes(".")) current += ".";
}
function pressOperator(op) {
  if (operator && !fresh) current = compute(previous, current, operator);
  if (current === "Error") { previous = null; operator = null; return; }
  previous = current; operator = op; fresh = true; lastOp = null;
}
function equals() {
  if (operator) {
    lastVal = current; lastOp = operator;
    current = compute(previous, current, operator);
    operator = null; previous = null; fresh = true;
  } else if (lastOp) {
    current = compute(current, lastVal, lastOp); fresh = true;
  }
}
function percent() { if (current !== "Error") current = String(parseFloat((parseFloat(current) / 100).toPrecision(12))); }
function sign() { if (current !== "0" && current !== "Error") current = current.startsWith("-") ? current.slice(1) : "-" + current; }
function clearAll() { current = "0"; previous = null; operator = null; lastOp = null; fresh = false; }

// ---------- ONE LISTENER FOR ALL KEYS ----------
document.querySelector(".keys").addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  const { num, op, action } = b.dataset;
  if (num !== undefined) digit(num);
  else if (op) pressOperator(op);
  else if (action === "dot") decimal();
  else if (action === "equals") equals();
  else if (action === "percent") percent();
  else if (action === "sign") sign();
  else if (action === "clear") clearAll();
  render();
});

render();