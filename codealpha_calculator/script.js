const OP_SYMBOLS = {
  "+": "+",
  "-": "−",
  "*": "×",
  "/": "÷"
};

const OPERATORS = new Set(["+", "-", "*", "/"]);

const state = {
  tokens: ["0"],
  justEvaluated: false,
  lastExpression: "",
  error: null,
  history: [],
  theme: "dark"
};

const els = {
  expressionDisplay: document.getElementById("expressionDisplay"),
  resultDisplay: document.getElementById("resultDisplay"),
  livePreviewBadge: document.getElementById("livePreviewBadge"),
  keypad: document.getElementById("keypad"),
  historyToggleBtn: document.getElementById("historyToggleBtn"),
  historyPanel: document.getElementById("historyPanel"),
  historyList: document.getElementById("historyList"),
  clearHistoryBtn: document.getElementById("clearHistoryBtn"),
  themeToggleBtn: document.getElementById("themeToggleBtn"),
  themeToggleIcon: document.getElementById("themeToggleIcon"),
  themeToggleLabel: document.getElementById("themeToggleLabel")
};

function isOperator(token) {
  return OPERATORS.has(token);
}

function formatNumber(num) {
  if (!Number.isFinite(num)) {
    throw new Error("Result is undefined");
  }
  if (Object.is(num, -0) || num === 0) {
    return "0";
  }

  const abs = Math.abs(num);
  if (abs >= 1e12 || (abs > 0 && abs < 1e-9)) {
    return num.toExponential(6).replace(/\.?0+e/, "e");
  }

  const rounded = Number(num.toPrecision(12));
  return String(rounded);
}

/**
 * Evaluates a tokenized arithmetic expression respecting standard precedence (*, / before +, -).
 */
function evaluateTokens(rawTokens) {
  if (!rawTokens.length) return 0;

  const working = [...rawTokens];
  if (isOperator(working[working.length - 1])) {
    working.pop();
  }
  if (!working.length) return 0;

  // Pass 1: Multiplication and division
  const afterMulDiv = [];
  let i = 0;
  while (i < working.length) {
    const token = working[i];
    if (token === "*" || token === "/") {
      const left = Number(afterMulDiv.pop());
      const right = Number(working[i + 1]);
      if (token === "/" && right === 0) {
        throw new Error("Cannot divide by 0");
      }
      const val = token === "*" ? left * right : left / right;
      afterMulDiv.push(val);
      i += 2;
    } else {
      afterMulDiv.push(Number.isNaN(Number(token)) ? token : Number(token));
      i += 1;
    }
  }

  // Pass 2: Addition and subtraction
  let result = Number(afterMulDiv[0]);
  for (let j = 1; j < afterMulDiv.length; j += 2) {
    const op = afterMulDiv[j];
    const right = Number(afterMulDiv[j + 1]);
    result = op === "+" ? result + right : result - right;
  }

  return result;
}

function formatExpression(tokens) {
  return tokens
    .map((token) => (isOperator(token) ? ` ${OP_SYMBOLS[token]} ` : token))
    .join("");
}

function appendDigit(digit) {
  if (state.error) {
    clearAll();
  }

  if (state.justEvaluated) {
    state.tokens = [digit];
    state.justEvaluated = false;
    state.lastExpression = "";
    render();
    return;
  }

  const lastIndex = state.tokens.length - 1;
  const last = state.tokens[lastIndex];

  if (isOperator(last)) {
    state.tokens.push(digit);
  } else if (last === "0") {
    state.tokens[lastIndex] = digit;
  } else if (last === "-0") {
    state.tokens[lastIndex] = `-${digit}`;
  } else if (last.replace("-", "").replace(".", "").length < 15) {
    state.tokens[lastIndex] = last + digit;
  }

  render();
}

function appendDecimal() {
  if (state.error) {
    clearAll();
  }

  if (state.justEvaluated) {
    state.tokens = ["0."];
    state.justEvaluated = false;
    state.lastExpression = "";
    render();
    return;
  }

  const lastIndex = state.tokens.length - 1;
  const last = state.tokens[lastIndex];

  if (isOperator(last)) {
    state.tokens.push("0.");
  } else if (!last.includes(".")) {
    state.tokens[lastIndex] = `${last}.`;
  }

  render();
}

function appendOperator(op) {
  if (state.error) {
    clearAll();
  }

  if (state.justEvaluated) {
    state.justEvaluated = false;
    state.lastExpression = "";
  }

  const lastIndex = state.tokens.length - 1;
  const last = state.tokens[lastIndex];

  if (isOperator(last)) {
    state.tokens[lastIndex] = op;
  } else {
    if (last.endsWith(".")) {
      state.tokens[lastIndex] = last.slice(0, -1) || "0";
    }
    state.tokens.push(op);
  }

  render();
}

function toggleSign() {
  if (state.error) {
    clearAll();
    return;
  }

  const lastIndex = state.tokens.length - 1;
  const last = state.tokens[lastIndex];
  if (isOperator(last) || last === "0") return;

  if (state.justEvaluated) {
    state.justEvaluated = false;
    state.lastExpression = "";
  }

  state.tokens[lastIndex] = last.startsWith("-") ? last.slice(1) : `-${last}`;
  render();
}

function applyPercent() {
  if (state.error) {
    clearAll();
    return;
  }

  const lastIndex = state.tokens.length - 1;
  const last = state.tokens[lastIndex];
  if (isOperator(last)) return;

  if (state.justEvaluated) {
    state.justEvaluated = false;
    state.lastExpression = "";
  }

  try {
    state.tokens[lastIndex] = formatNumber(Number(last) / 100);
  } catch (err) {
    state.error = err.message;
  }
  render();
}

function backspace() {
  if (state.error) {
    clearAll();
    return;
  }

  if (state.justEvaluated) {
    state.justEvaluated = false;
    state.lastExpression = "";
  }

  const lastIndex = state.tokens.length - 1;
  const last = state.tokens[lastIndex];

  if (isOperator(last)) {
    state.tokens.pop();
  } else if (last.length > 1) {
    const trimmed = last.slice(0, -1);
    if (trimmed === "-") {
      state.tokens.pop();
    } else {
      state.tokens[lastIndex] = trimmed;
    }
  } else {
    state.tokens.pop();
  }

  if (!state.tokens.length) {
    state.tokens = ["0"];
  }

  render();
}

function clearAll() {
  state.tokens = ["0"];
  state.justEvaluated = false;
  state.lastExpression = "";
  state.error = null;
  render();
}

function evaluate() {
  if (state.error) {
    clearAll();
    return;
  }

  const hasOperator = state.tokens.some(isOperator);
  if (!hasOperator) {
    state.justEvaluated = true;
    render();
    return;
  }

  const evalTokens = [...state.tokens];
  if (isOperator(evalTokens[evalTokens.length - 1])) {
    evalTokens.pop();
  }

  const exprText = formatExpression(evalTokens);

  try {
    const rawResult = evaluateTokens(evalTokens);
    const formatted = formatNumber(rawResult);

    if (evalTokens.some(isOperator)) {
      addHistoryItem(exprText, formatted);
    }

    state.lastExpression = `${exprText} =`;
    state.tokens = [formatted];
    state.justEvaluated = true;
    state.error = null;
  } catch (err) {
    state.lastExpression = exprText;
    state.error = err.message;
    state.justEvaluated = false;
  }

  render();
}

function addHistoryItem(expression, result) {
  state.history.unshift({ expression, result });
  if (state.history.length > 12) {
    state.history.pop();
  }
  renderHistory();
}

function renderHistory() {
  els.historyList.innerHTML = "";

  if (!state.history.length) {
    const li = document.createElement("li");
    li.className = "history-empty";
    li.textContent = "No calculations yet";
    els.historyList.appendChild(li);
    return;
  }

  state.history.forEach((item) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "history-item-btn";
    btn.innerHTML = `
      <span>${item.expression}</span>
      <span class="history-item-res">= ${item.result}</span>
    `;
    btn.addEventListener("click", () => {
      state.tokens = [item.result];
      state.lastExpression = `${item.expression} =`;
      state.justEvaluated = true;
      state.error = null;
      render();
    });
    li.appendChild(btn);
    els.historyList.appendChild(li);
  });
}

function render() {
  els.resultDisplay.classList.remove("is-preview", "is-error");
  els.livePreviewBadge.hidden = true;

  if (state.error) {
    els.expressionDisplay.textContent = state.lastExpression || "Error";
    els.resultDisplay.textContent = state.error;
    els.resultDisplay.classList.add("is-error");
    return;
  }

  const hasOperator = state.tokens.some(isOperator);

  if (state.justEvaluated && state.lastExpression) {
    els.expressionDisplay.textContent = state.lastExpression;
    els.resultDisplay.textContent = state.tokens[0];
    return;
  }

  const expr = formatExpression(state.tokens);
  els.expressionDisplay.textContent = expr;

  if (!hasOperator) {
    els.resultDisplay.textContent = state.tokens[0];
    return;
  }

  try {
    const preview = formatNumber(evaluateTokens(state.tokens));
    els.resultDisplay.textContent = preview;
    els.resultDisplay.classList.add("is-preview");
    els.livePreviewBadge.hidden = false;
  } catch (err) {
    els.resultDisplay.textContent = err.message;
    els.resultDisplay.classList.add("is-error");
  }
}

function flashButtonForKey(keyMatch) {
  const btn = els.keypad.querySelector(`[data-key="${CSS.escape(keyMatch)}"]`);
  if (!btn) return;

  btn.classList.add("is-pressed");
  window.setTimeout(() => {
    btn.classList.remove("is-pressed");
  }, 130);
}

function handleKeypadClick(event) {
  const btn = event.target.closest("button.key");
  if (!btn) return;

  const { digit, operator, action } = btn.dataset;
  if (digit !== undefined) {
    appendDigit(digit);
  } else if (operator !== undefined) {
    appendOperator(operator);
  } else if (action === "decimal") {
    appendDecimal();
  } else if (action === "clear") {
    clearAll();
  } else if (action === "backspace") {
    backspace();
  } else if (action === "sign") {
    toggleSign();
  } else if (action === "percent") {
    applyPercent();
  } else if (action === "equals") {
    evaluate();
  }
}

function handleKeyDown(event) {
  if (event.ctrlKey || event.metaKey || event.altKey) return;

  const { key } = event;

  if (/^[0-9]$/.test(key)) {
    flashButtonForKey(key);
    appendDigit(key);
  } else if (key === ".") {
    flashButtonForKey(".");
    appendDecimal();
  } else if (OPERATORS.has(key)) {
    if (key === "/") event.preventDefault();
    flashButtonForKey(key);
    appendOperator(key);
  } else if (key === "%") {
    flashButtonForKey("%");
    applyPercent();
  } else if (key === "Enter" || key === "=") {
    event.preventDefault();
    flashButtonForKey("Enter");
    evaluate();
  } else if (key === "Backspace") {
    event.preventDefault();
    flashButtonForKey("Backspace");
    backspace();
  } else if (key === "Escape" || key === "Delete" || key.toLowerCase() === "c") {
    flashButtonForKey("Escape");
    clearAll();
  }
}

function toggleTheme() {
  state.theme = state.theme === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", state.theme);
  const nextLabel = state.theme === "dark" ? "Light" : "Dark";
  els.themeToggleLabel.textContent = nextLabel;
  els.themeToggleIcon.src =
    state.theme === "dark"
      ? "assets/icons/theme-light.svg"
      : "assets/icons/theme-dark.svg";
  els.themeToggleBtn.setAttribute(
    "aria-label",
    `Switch to ${nextLabel.toLowerCase()} theme`
  );
}

function toggleHistoryPanel() {
  const isHidden = els.historyPanel.hidden;
  els.historyPanel.hidden = !isHidden;
  els.historyToggleBtn.setAttribute("aria-expanded", String(isHidden));
}

function init() {
  els.keypad.addEventListener("click", handleKeypadClick);
  document.addEventListener("keydown", handleKeyDown);
  els.themeToggleBtn.addEventListener("click", toggleTheme);
  els.historyToggleBtn.addEventListener("click", toggleHistoryPanel);
  els.clearHistoryBtn.addEventListener("click", () => {
    state.history = [];
    renderHistory();
  });

  renderHistory();
  render();
}

init();
