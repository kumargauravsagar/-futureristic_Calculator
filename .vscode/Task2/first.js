const preview = document.getElementById("preview");
const mainDisplay = document.getElementById("mainDisplay");
const buttons = document.querySelectorAll(".btn");
const historyList = document.getElementById("historyList");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");
const errorToast = document.getElementById("errorToast");
const themeBtn = document.getElementById("themeBtn");
const soundBtn = document.getElementById("soundBtn");

let expression = "";
let history = JSON.parse(localStorage.getItem("calcHistory")) || [];
let soundOn = true;

// Render history
function renderHistory() {
  historyList.innerHTML = "";
  history.forEach(h => {
    const li = document.createElement("li");
    li.textContent = `[${h.time}] ${h.expr} = ${h.result}`;
    historyList.appendChild(li);
  });
}
renderHistory();

// Play sound
function playSound() {
  if (!soundOn) return;
  const audio = new Audio("https://freesound.org/data/previews/522/522084_6932017-lq.mp3");
  audio.volume = 0.2;
  audio.play();
}

// Update display
function updateDisplay() {
  preview.textContent = expression;
}

// Show error
function showError() {
  errorToast.style.display = "block";
  setTimeout(() => errorToast.style.display = "none", 2000);
}

// Calculate
function calculate() {
  try {
    let safeExpr = expression.replace(/×/g, "*").replace(/÷/g, "/").replace(/√/g, "Math.sqrt");
    // Handle scientific functions
    safeExpr = safeExpr.replace(/sin\(/g, "Math.sin(").replace(/cos\(/g, "Math.cos(").replace(/tan\(/g, "Math.tan(").replace(/log\(/g, "Math.log10(");
    let result = Function('"use strict";return (' + safeExpr + ')')();
    mainDisplay.textContent = result;
    history.push({ expr: expression, result, time: new Date().toLocaleTimeString() });
    localStorage.setItem("calcHistory", JSON.stringify(history));
    renderHistory();
    expression = result.toString();

    // Add vibration and matrix effect
    document.body.classList.add('vibrate');
    setTimeout(() => document.body.classList.remove('vibrate'), 300);

    // Matrix transition
    const matrixDiv = document.createElement('div');
    matrixDiv.className = 'matrix-transition';
    matrixDiv.textContent = '0101010101';
    document.body.appendChild(matrixDiv);
    setTimeout(() => document.body.removeChild(matrixDiv), 1000);

  } catch (e) {
    showError();
  }
}

// Button click events
buttons.forEach(btn => {
  btn.addEventListener("click", () => {
    playSound();
    const value = btn.dataset.value;
    const action = btn.dataset.action;

    if (action === "clear") {
      expression = "";
      mainDisplay.textContent = "0";
    } else if (action === "delete") {
      expression = expression.slice(0, -1);
    } else if (action === "equals") {
      calculate();
      return;
    } else if (value !== undefined) {
      expression += value;
    }
    updateDisplay();
  });
});

// Keyboard support
document.addEventListener("keydown", (e) => {
  playSound();
  if ("0123456789.+-*/%()".includes(e.key)) {
    expression += e.key;
  } else if (e.key === "Enter") {
    calculate();
  } else if (e.key === "Backspace") {
    expression = expression.slice(0, -1);
  } else if (e.key === "Escape") {
    expression = "";
    mainDisplay.textContent = "0";
  } else if (e.key.toLowerCase() === "s") {
    expression += "sin(";
  } else if (e.key.toLowerCase() === "c") {
    expression += "cos(";
  } else if (e.key.toLowerCase() === "t") {
    expression += "tan(";
  } else if (e.key.toLowerCase() === "r") {
    expression += "sqrt(";
  } else if (e.key.toLowerCase() === "l") {
    expression += "log(";
  }
  updateDisplay();
});

// Clear history
clearHistoryBtn.addEventListener("click", () => {
  history = [];
  localStorage.removeItem("calcHistory");
  renderHistory();
});

// Theme toggle
themeBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  themeBtn.textContent = document.body.classList.contains("dark") ? "☀️" : "🌙";
});

// Sound toggle
soundBtn.addEventListener("click", () => {
  soundOn = !soundOn;
  soundBtn.textContent = soundOn ? "🔊" : "🔇";
  if (soundOn) {
    playSound();
  }
});
