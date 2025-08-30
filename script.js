const balance = document.getElementById("balance");
const income = document.getElementById("income");
const expense = document.getElementById("expense");
const transactionList = document.getElementById("transaction-list");
const form = document.getElementById("transaction-form");
const text = document.getElementById("text");
const amount = document.getElementById("amount");
const goalInput = document.getElementById("goal");
const goalStatus = document.getElementById("goal-status");
const progressBar = document.getElementById("progress");

// Load from localStorage
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];
let budgetGoal = JSON.parse(localStorage.getItem("goal")) || 0;

// Chart.js Setup
const ctx = document.getElementById("financeChart").getContext("2d");
let financeChart = new Chart(ctx, {
  type: "doughnut",
  data: {
    labels: ["Income", "Expense"],
    datasets: [{
      data: [0, 0],
      backgroundColor: ["#2ecc71", "#e74c3c"]
    }]
  }
});

// Add Transaction
function addTransaction(e) {
  e.preventDefault();

  if (text.value.trim() === "" || amount.value.trim() === "") {
    alert("Please enter description and amount");
    return;
  }

  const transaction = {
    id: Date.now(),
    text: text.value,
    amount: +amount.value
  };

  transactions.push(transaction);
  updateLocalStorage();
  addTransactionDOM(transaction);
  updateValues();

  text.value = "";
  amount.value = "";
}

// DOM Transaction
function addTransactionDOM(transaction) {
  const sign = transaction.amount > 0 ? "+" : "-";
  const item = document.createElement("li");

  item.classList.add(transaction.amount > 0 ? "plus" : "minus");

  item.innerHTML = `
    ${transaction.text} <span>${sign}₹${Math.abs(transaction.amount)}</span>
    <button class="delete-btn" onclick="removeTransaction(${transaction.id})">x</button>
  `;

  transactionList.appendChild(item);
}

// Update Balance, Income, Expense
function updateValues() {
  const amounts = transactions.map(t => t.amount);

  const total = amounts.reduce((acc, item) => acc + item, 0).toFixed(2);
  const inc = amounts.filter(item => item > 0).reduce((acc, item) => acc + item, 0).toFixed(2);
  const exp = (amounts.filter(item => item < 0).reduce((acc, item) => acc + item, 0) * -1).toFixed(2);

  balance.innerText = `₹${total}`;
  income.innerText = `₹${inc}`;
  expense.innerText = `₹${exp}`;

  // Update Chart
  financeChart.data.datasets[0].data = [inc, exp];
  financeChart.update();

  // Update Goal Progress
  if (budgetGoal > 0) {
    let spent = exp;
    let progress = Math.min((spent / budgetGoal) * 100, 100);
    progressBar.style.width = progress + "%";
    goalStatus.innerText = `Goal: ₹${budgetGoal} | Spent: ₹${spent}`;
  }
}

// Remove Transaction
function removeTransaction(id) {
  transactions = transactions.filter(transaction => transaction.id !== id);
  updateLocalStorage();
  init();
}

// Update LocalStorage
function updateLocalStorage() {
  localStorage.setItem("transactions", JSON.stringify(transactions));
  localStorage.setItem("goal", JSON.stringify(budgetGoal));
}

// Init
function init() {
  transactionList.innerHTML = "";
  transactions.forEach(addTransactionDOM);
  updateValues();
  if (budgetGoal > 0) {
    goalStatus.innerText = `Goal: ₹${budgetGoal}`;
  }
}

// Set Budget Goal
function setGoal() {
  budgetGoal = +goalInput.value;
  if (budgetGoal <= 0) {
    alert("Please enter a valid goal");
    return;
  }
  updateLocalStorage();
  updateValues();
}

// Export CSV
function exportCSV() {
  let csv = "Description,Amount\n";
  transactions.forEach(t => {
    csv += `${t.text},${t.amount}\n`;
  });

  const blob = new Blob([csv], { type: "text/csv" });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.setAttribute("hidden", "");
  a.setAttribute("href", url);
  a.setAttribute("download", "transactions.csv");
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

init();
form.addEventListener("submit", addTransaction);
