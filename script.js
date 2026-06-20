const form = document.getElementById("form");

ready(() => {
  render();
});

function transactionFormSubmit(event) {
  event.preventDefault();

  const name = document.querySelector("input#transaction-name").value;
  const selectedType = document.querySelector(
    'input[name="type"]:checked',
  ).value;
  const amount = parseFloat(
    document.querySelector("input#transaction-amount").value,
  );

  addTransaction(name, selectedType, amount);
  resetForm();
}

function resetForm() {
  document.querySelector("input#transaction-name").value = "";
  document.querySelector('input[name="type"]:checked').value = "";
  document.querySelector("input#transaction-amount").value = "";
}

function calculate() {
  const transactions = getTransactions();

  const income = transactions
    .filter((transaction) => transaction.type === "income")
    .reduce((prev, currentValue) => prev + currentValue.amount, 0);

  const expenses = transactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((prev, currentValue) => prev + currentValue.amount, 0);

  const balance = income - expenses;

  return { income, expenses, balance };
}

function renderTransactionDOM(transaction) {
  const sign = transaction.type === "income" ? "+" : "-";

  const itemClass = transaction.type === "income" ? "income" : "expense";

  const item = document.createElement("li");
  item.classList.add("transaction-item", itemClass);

  item.innerHTML = `
    <div>
      <span class="transaction-item-title">${transaction.name}</span>
    </div>
    <div style="display: flex; align-items: center; gap: 12px;">
      <span class="transaction-item-value">${sign}${transaction.amount.toFixed(2)} руб.</span>
      <button class="delete-btn" onclick="removeTransaction('${transaction.id}')">Удалить</button>
    </div>
  `;

  list.appendChild(item);
}

function render() {
  const transactionList = document.querySelector(".transaction-list");
  const nowBalanceSelector = document.querySelector("#now-balance h1");
  const income = document.querySelector("p#money-plus.stat-value");
  const expense = document.querySelector("p#money-minus.stat-value");
  const transactionCountBadge = document.getElementById("count-badge");

  const data = calculate();
  const transactions = getTransactions();
  nowBalanceSelector.textContent = `${data.balance.toFixed(2)} руб.`;
  income.textContent = `+${data.income.toFixed(2)} руб.`;
  expense.textContent = `-${data.expenses.toFixed(2)} руб.`;
  transactionCountBadge.textContent = `${transactions.length} транзакций`;

  transactionList.innerHTML = "";
  transactions.forEach((x) => renderTransactionDOM(x));
}

function removeTransaction(id) {
  const transactions = getTransactions();

  const transactionIndex = transactions.indexOf((x) => x.id == id);
  const result = transactions.toSpliced(transactionIndex, 1);

  localStorage.setItem("transactions", JSON.stringify(result));
  render();
}

function addTransaction(name, type, amount) {
  if (!name || !type || !amount)
    return alert("Некорректный ввод. Проверьте поля формы");

  if (type != "income" && type != "expense")
    return alert("Некорректный тип операции");

  const transactions = getTransactions();

  const newTransaction = {
    id: crypto.randomUUID(),
    name,
    type,
    amount,
  };

  transactions.push(newTransaction);
  saveTransactions(transactions);
  render();
}

function getTransactions() {
  const storageData = localStorage.getItem("transactions");
  if (storageData == null) {
    localStorage.setItem("transactions", JSON.stringify([]));
    return [];
  }

  return JSON.parse(storageData);
}

function saveTransactions(data) {
  localStorage.setItem("transactions", JSON.stringify(data));
  calculate();
}

// https://youmightnotneedjquery.com/#ready
function ready(fn) {
  if (document.readyState !== "loading") {
    fn();
  } else {
    document.addEventListener("DOMContentLoaded", fn);
  }
}

document.addEventListener("submit", transactionFormSubmit);
