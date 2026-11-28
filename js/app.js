// ==========================================
// 1. DOM ELEMENTS
// ==========================================

const openModalBtn = document.getElementById("openTransactionModal");
const closeModalBtn = document.getElementById("closeTransactionModal");
const transactionModal = document.getElementById("transactionModal");

const transactionForm = document.getElementById("transactionForm");
const transactionType = document.getElementById("transactionType");
const amountInput = document.getElementById("amount");
const category = document.getElementById("category");
const categoryGroup = document.getElementById("categoryGroup");
const walletFields = document.getElementById("walletFields");
const transactionDate = document.getElementById("transactionDate");
const note = document.getElementById("note");

const totalBalanceElement = document.getElementById("totalBalance");
const savingsBalanceElement = document.getElementById("savingsBalance");
const spendingBalanceElement = document.getElementById("spendingBalance");

const recentTransactionsElement = document.getElementById("recentTransactions");

const monthlyIncomeElement = document.getElementById("monthlyIncome");
const monthlyExpensesElement = document.getElementById("monthlyExpenses");

const monthlyIncomeCardElement = document.getElementById("monthlyIncomeCard");
const monthlyExpensesCardElement = document.getElementById(
  "monthlyExpensesCard",
);

const pageTitle = document.getElementById("pageTitle");
const pageDescription = document.getElementById("pageDescription");
const dashboardPage = document.getElementById("dashboardPage");
const transactionsPage = document.getElementById("transactionsPage");

const navLinks = document.querySelectorAll(".nav-link[data-page]");

const historyBody = document.getElementById("transactionHistoryBody");
const emptyHistory = document.getElementById("emptyHistory");
const transactionCount = document.getElementById("transactionCount");

const transactionSearch = document.getElementById("transactionSearch");
const typeFilter = document.getElementById("typeFilter");
const walletFilter = document.getElementById("walletFilter");

// ==========================================
// 2. INITIAL DATA & STATE
// ==========================================

const initialBalances = {
  savings: 1000000,
  spending: 500000,
};

const STORAGE_KEY = "pocketFlowTransactions";

let transactions = [];
let editingTransactionId = null;

const categories = {
  income: ["Allowance", "Salary", "Bonus", "Other"],

  expense: [
    "Food",
    "Transport",
    "Shopping",
    "Bills",
    "Entertainment",
    "Health",
    "Education",
    "Other",
  ],
};

// ==========================================
// 3. LOCAL STORAGE
// ==========================================

function saveTransactions() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  } catch (error) {
    console.error("Failed to save transactions:", error);
    alert("Unable to save transactions to browser storage.");
  }
}

function loadTransactions() {
  const savedTransactions = localStorage.getItem(STORAGE_KEY);

  if (!savedTransactions) {
    transactions = [];
    return;
  }

  try {
    const parsedTransactions = JSON.parse(savedTransactions);

    transactions = Array.isArray(parsedTransactions) ? parsedTransactions : [];
  } catch (error) {
    console.error("Failed to load transactions:", error);
    transactions = [];
  }
}

// ==========================================
// 4. HELPER FUNCTIONS
// ==========================================

function getTodayDate() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatTransactionDate(date) {
  if (!date) return "-";

  const transactionDate = new Date(date + "T00:00:00");

  return transactionDate.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatCurrency(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function getWalletName(wallet) {
  return wallet === "savings" ? "Savings" : "Spending";
}

function getTransactionDescription(transaction) {
  if (transaction.type === "transfer") {
    const from = getWalletName(transaction.fromWallet);
    const to = getWalletName(transaction.toWallet);

    return `${from} → ${to}`;
  }

  if (!transaction.category) {
    return transaction.type;
  }

  return (
    transaction.category.charAt(0).toUpperCase() + transaction.category.slice(1)
  );
}

function getTransactionTypeLabel(type) {
  return type.charAt(0).toUpperCase() + type.slice(1);
}

// ==========================================
// 5. PAGE NAVIGATION
// ==========================================

function showPage(page) {
  const isDashboard = page === "dashboard";

  dashboardPage.hidden = !isDashboard;
  transactionsPage.hidden = isDashboard;

  pageTitle.textContent = isDashboard ? "Dashboard" : "Transactions";

  pageDescription.textContent = isDashboard
    ? "Welcome back! Here's your financial overview."
    : "View, search, edit, and manage all your transactions.";

  navLinks.forEach(function (link) {
    link.classList.toggle("active", link.dataset.page === page);
  });

  if (!isDashboard) {
    renderTransactionHistory();
  }
}

navLinks.forEach(function (link) {
  link.addEventListener("click", function (event) {
    event.preventDefault();

    showPage(link.dataset.page);
  });
});

document
  .getElementById("viewAllTransactions")
  .addEventListener("click", function () {
    showPage("transactions");
  });

// ==========================================
// 6. MODAL OPEN / CLOSE
// ==========================================

function openTransactionModal() {
  editingTransactionId = null;

  resetTransactionForm();

  document.getElementById("modalTitle").textContent = "Add Transaction";

  document.getElementById("modalDescription").textContent =
    "Record your financial activity";

  document.getElementById("saveTransactionBtn").textContent =
    "Save Transaction";

  transactionModal.classList.add("active");
}

function closeTransactionModal() {
  transactionModal.classList.remove("active");

  resetTransactionForm();

  editingTransactionId = null;
}

openModalBtn.addEventListener("click", openTransactionModal);

closeModalBtn.addEventListener("click", closeTransactionModal);

transactionModal.addEventListener("click", function (event) {
  if (event.target === transactionModal) {
    closeTransactionModal();
  }
});

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && transactionModal.classList.contains("active")) {
    closeTransactionModal();
  }
});

// ==========================================
// 7. DYNAMIC FORM FIELDS
// ==========================================

function updateCategory(type) {
  category.innerHTML = '<option value="">Select category</option>';

  if (type === "transfer") {
    categoryGroup.style.display = "none";
    category.required = false;

    return;
  }

  categoryGroup.style.display = "block";
  category.required = true;

  if (categories[type]) {
    categories[type].forEach(function (item) {
      const option = document.createElement("option");

      option.value = item.toLowerCase();
      option.textContent = item;

      category.appendChild(option);
    });
  }
}

function updateWalletFields(type) {
  walletFields.innerHTML = "";

  if (type === "income" || type === "expense") {
    walletFields.innerHTML = `
      <div class="form-group">
        <label for="wallet">Wallet</label>

        <select id="wallet" required>
          <option value="">Select wallet</option>
          <option value="savings">Savings</option>
          <option value="spending">Spending</option>
        </select>
      </div>
    `;
  }

  if (type === "transfer") {
    walletFields.innerHTML = `
      <div class="form-group">
        <label for="fromWallet">From Wallet</label>

        <select id="fromWallet" required>
          <option value="">Select source wallet</option>
          <option value="savings">Savings</option>
          <option value="spending">Spending</option>
        </select>
      </div>

      <div class="form-group">
        <label for="toWallet">To Wallet</label>

        <select id="toWallet" required>
          <option value="">Select destination wallet</option>
          <option value="savings">Savings</option>
          <option value="spending">Spending</option>
        </select>
      </div>
    `;
  }
}

transactionType.addEventListener("change", function () {
  const selectedType = transactionType.value;

  updateCategory(selectedType);
  updateWalletFields(selectedType);
});

// ==========================================
// 8. FORM RESET
// ==========================================

function resetTransactionForm() {
  transactionForm.reset();

  category.innerHTML = '<option value="">Select category</option>';

  categoryGroup.style.display = "block";
  category.required = true;

  walletFields.innerHTML = "";

  transactionDate.value = getTodayDate();
}

// ==========================================
// 9. BALANCE CALCULATION
// ==========================================

function calculateWalletBalances(sourceTransactions = transactions) {
  const balances = {
    savings: initialBalances.savings,
    spending: initialBalances.spending,
  };

  sourceTransactions.forEach(function (transaction) {
    if (transaction.type === "income") {
      balances[transaction.wallet] += Number(transaction.amount);
    }

    if (transaction.type === "expense") {
      balances[transaction.wallet] -= Number(transaction.amount);
    }

    if (transaction.type === "transfer") {
      balances[transaction.fromWallet] -= Number(transaction.amount);
      balances[transaction.toWallet] += Number(transaction.amount);
    }
  });

  return balances;
}

// ==========================================
// 10. TRANSACTION VALIDATION
// ==========================================

function validateTransaction(type, amount, wallet, fromWallet, toWallet) {
  if (!Number.isFinite(amount) || amount <= 0) {
    alert("Amount must be greater than zero.");
    return false;
  }

  if (!["income", "expense", "transfer"].includes(type)) {
    alert("Please select a valid transaction type.");
    return false;
  }

  if (!transactionDate.value) {
    alert("Please select a transaction date.");
    return false;
  }

  if (type === "income" || type === "expense") {
    if (!category.value) {
      alert("Please select a category.");
      return false;
    }

    if (!["savings", "spending"].includes(wallet)) {
      alert("Please select a valid wallet.");
      return false;
    }
  }

  if (type === "transfer") {
    if (
      !["savings", "spending"].includes(fromWallet) ||
      !["savings", "spending"].includes(toWallet)
    ) {
      alert("Please select both wallets.");
      return false;
    }

    if (fromWallet === toWallet) {
      alert("Source and destination wallets must be different.");
      return false;
    }
  }

  // Exclude the old transaction when validating an edit.
  const remainingTransactions = editingTransactionId
    ? transactions.filter(function (item) {
        return item.id !== editingTransactionId;
      })
    : transactions;

  const availableBalances = calculateWalletBalances(remainingTransactions);

  if (type === "expense" && amount > availableBalances[wallet]) {
    alert(`Insufficient ${getWalletName(wallet)} balance.`);
    return false;
  }

  if (type === "transfer" && amount > availableBalances[fromWallet]) {
    alert(`Insufficient ${getWalletName(fromWallet)} balance.`);
    return false;
  }

  return true;
}

// ==========================================
// 11. UPDATE DASHBOARD BALANCES
// ==========================================

function updateDashboardBalances() {
  const balances = calculateWalletBalances();

  const totalBalance = balances.savings + balances.spending;

  totalBalanceElement.textContent = formatCurrency(totalBalance);
  savingsBalanceElement.textContent = formatCurrency(balances.savings);
  spendingBalanceElement.textContent = formatCurrency(balances.spending);
}

// ==========================================
// 12. RENDER RECENT TRANSACTIONS
// ==========================================

function renderRecentTransactions() {
  recentTransactionsElement.innerHTML = "";

  if (transactions.length === 0) {
    recentTransactionsElement.innerHTML = `
      <p class="empty-transactions">No transactions yet.</p>
    `;

    return;
  }

  const recentTransactions = [...transactions].reverse().slice(0, 5);

  recentTransactions.forEach(function (transaction) {
    const isIncome = transaction.type === "income";
    const isExpense = transaction.type === "expense";

    const iconClass = isIncome
      ? "income-icon"
      : isExpense
        ? "expense-icon"
        : "transfer-icon";

    const iconSymbol = isIncome ? "+" : isExpense ? "-" : "↔";

    const amountPrefix = isIncome ? "+" : isExpense ? "-" : "";

    const transactionLabel = getTransactionTypeLabel(transaction.type);

    const walletLabel =
      transaction.type === "transfer"
        ? getTransactionDescription(transaction)
        : getWalletName(transaction.wallet);

    const item = document.createElement("div");

    item.className = "transaction-item";

    item.innerHTML = `
      <div class="transaction-info">
        <div class="transaction-icon ${iconClass}">
          ${iconSymbol}
        </div>

        <div>
          <h4></h4>
          <p></p>
        </div>
      </div>

      <span class="amount ${
        isIncome ? "income-amount" : isExpense ? "expense-amount" : ""
      }"></span>
    `;

    item.querySelector("h4").textContent =
      transaction.note || getTransactionDescription(transaction);

    item.querySelector("p").textContent =
      `${transactionLabel} · ${formatTransactionDate(transaction.date)} · ${walletLabel}`;

    item.querySelector(".amount").textContent =
      `${amountPrefix} ${formatCurrency(transaction.amount)}`;

    recentTransactionsElement.appendChild(item);
  });
}

// ==========================================
// 13. MONTHLY SUMMARY
// ==========================================

function updateMonthlySummary() {
  const today = new Date();

  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();

  let monthlyIncome = 0;
  let monthlyExpenses = 0;

  transactions.forEach(function (transaction) {
    const [year, month] = transaction.date.split("-").map(Number);

    const isCurrentMonth = month - 1 === currentMonth && year === currentYear;

    if (!isCurrentMonth) {
      return;
    }

    if (transaction.type === "income") {
      monthlyIncome += Number(transaction.amount);
    }

    if (transaction.type === "expense") {
      monthlyExpenses += Number(transaction.amount);
    }
  });

  monthlyIncomeElement.textContent = formatCurrency(monthlyIncome);
  monthlyExpensesElement.textContent = formatCurrency(monthlyExpenses);

  monthlyIncomeCardElement.textContent = formatCurrency(monthlyIncome);
  monthlyExpensesCardElement.textContent = formatCurrency(monthlyExpenses);

  const largestValue = Math.max(monthlyIncome, monthlyExpenses, 1);

  document.getElementById("incomeProgress").style.width =
    `${(monthlyIncome / largestValue) * 100}%`;

  document.getElementById("expenseProgress").style.width =
    `${(monthlyExpenses / largestValue) * 100}%`;
}

// ==========================================
// 14. UPDATE ALL DASHBOARD DATA
// ==========================================

function updateDashboard() {
  updateDashboardBalances();
  renderRecentTransactions();
  updateMonthlySummary();
}

// ==========================================
// 15. FILTER TRANSACTIONS
// ==========================================

function getFilteredTransactions() {
  const searchTerm = transactionSearch.value.trim().toLowerCase();

  const selectedType = typeFilter.value;
  const selectedWallet = walletFilter.value;

  return [...transactions].reverse().filter(function (transaction) {
    const searchableText = [
      transaction.note || "",
      transaction.category || "",
      getTransactionDescription(transaction),
      transaction.type,
    ]
      .join(" ")
      .toLowerCase();

    const matchesSearch = searchableText.includes(searchTerm);

    const matchesType =
      selectedType === "all" || transaction.type === selectedType;

    const matchesWallet =
      selectedWallet === "all" ||
      (transaction.type === "transfer"
        ? transaction.fromWallet === selectedWallet ||
          transaction.toWallet === selectedWallet
        : transaction.wallet === selectedWallet);

    return matchesSearch && matchesType && matchesWallet;
  });
}

// ==========================================
// 16. RENDER TRANSACTION HISTORY
// ==========================================

function renderTransactionHistory() {
  const filteredTransactions = getFilteredTransactions();

  historyBody.innerHTML = "";

  transactionCount.textContent = `${filteredTransactions.length} ${
    filteredTransactions.length === 1 ? "transaction" : "transactions"
  }`;

  emptyHistory.hidden = filteredTransactions.length !== 0;

  filteredTransactions.forEach(function (transaction) {
    const isIncome = transaction.type === "income";
    const isExpense = transaction.type === "expense";

    const prefix = isIncome ? "+" : isExpense ? "-" : "";

    const iconClass = isIncome
      ? "income-icon"
      : isExpense
        ? "expense-icon"
        : "transfer-icon";

    const iconSymbol = isIncome ? "+" : isExpense ? "−" : "↔";

    const walletOrCategory =
      transaction.type === "transfer"
        ? getTransactionDescription(transaction)
        : `${getTransactionDescription(transaction)} · ${getWalletName(transaction.wallet)}`;

    const row = document.createElement("tr");

    row.innerHTML = `
      <td>
        <div class="history-transaction-name">
          <span class="transaction-icon ${iconClass}">
            ${iconSymbol}
          </span>

          <div>
            <strong class="history-note"></strong>
            <small class="history-type"></small>
          </div>
        </div>
      </td>

      <td class="history-category"></td>

      <td class="history-date"></td>

      <td class="align-right history-amount ${
        isIncome ? "income-amount" : isExpense ? "expense-amount" : ""
      }"></td>

      <td class="align-right">
        <div class="action-buttons">
          <button class="edit-btn" type="button" data-action="edit">
            Edit
          </button>

          <button class="delete-btn" type="button" data-action="delete">
            Delete
          </button>
        </div>
      </td>
    `;

    row.querySelector(".history-note").textContent =
      transaction.note || getTransactionDescription(transaction);

    row.querySelector(".history-type").textContent = getTransactionTypeLabel(
      transaction.type,
    );

    row.querySelector(".history-category").textContent = walletOrCategory;

    row.querySelector(".history-date").textContent = formatTransactionDate(
      transaction.date,
    );

    row.querySelector(".history-amount").textContent =
      `${prefix} ${formatCurrency(transaction.amount)}`;

    row
      .querySelector('[data-action="edit"]')
      .addEventListener("click", function () {
        editTransaction(transaction.id);
      });

    row
      .querySelector('[data-action="delete"]')
      .addEventListener("click", function () {
        deleteTransaction(transaction.id);
      });

    historyBody.appendChild(row);
  });
}

transactionSearch.addEventListener("input", renderTransactionHistory);
typeFilter.addEventListener("change", renderTransactionHistory);
walletFilter.addEventListener("change", renderTransactionHistory);

// ==========================================
// 17. EDIT TRANSACTION
// ==========================================

function editTransaction(id) {
  const transaction = transactions.find(function (item) {
    return item.id === id;
  });

  if (!transaction) return;

  editingTransactionId = id;

  resetTransactionForm();

  transactionType.value = transaction.type;

  updateCategory(transaction.type);
  updateWalletFields(transaction.type);

  amountInput.value = transaction.amount;
  transactionDate.value = transaction.date;
  note.value = transaction.note || "";

  if (transaction.type === "transfer") {
    document.getElementById("fromWallet").value = transaction.fromWallet;
    document.getElementById("toWallet").value = transaction.toWallet;
  } else {
    category.value = transaction.category;
    document.getElementById("wallet").value = transaction.wallet;
  }

  document.getElementById("modalTitle").textContent = "Edit Transaction";

  document.getElementById("modalDescription").textContent =
    "Update your transaction details";

  document.getElementById("saveTransactionBtn").textContent =
    "Update Transaction";

  transactionModal.classList.add("active");
}

// ==========================================
// 18. DELETE TRANSACTION
// ==========================================

function deleteTransaction(id) {
  const transaction = transactions.find(function (item) {
    return item.id === id;
  });

  if (!transaction) return;

  const confirmed = confirm(
    `Delete this ${transaction.type} transaction${
      transaction.note ? ` (${transaction.note})` : ""
    }?`,
  );

  if (!confirmed) return;

  transactions = transactions.filter(function (item) {
    return item.id !== id;
  });

  saveTransactions();

  updateDashboard();
  renderTransactionHistory();
}

// ==========================================
// 19. PROCESS TRANSACTION
// ==========================================

function processTransaction(event) {
  event.preventDefault();

  const type = transactionType.value;
  const amount = Number(amountInput.value);

  const walletElement = document.getElementById("wallet");
  const fromWalletElement = document.getElementById("fromWallet");
  const toWalletElement = document.getElementById("toWallet");

  const wallet = walletElement ? walletElement.value : null;

  const fromWallet = fromWalletElement ? fromWalletElement.value : null;

  const toWallet = toWalletElement ? toWalletElement.value : null;

  const isValid = validateTransaction(
    type,
    amount,
    wallet,
    fromWallet,
    toWallet,
  );

  if (!isValid) {
    return;
  }

  const transactionData = {
    id: editingTransactionId || crypto.randomUUID(),
    type: type,
    amount: amount,
    category: type === "transfer" ? null : category.value,
    wallet: type === "transfer" ? null : wallet,
    fromWallet: type === "transfer" ? fromWallet : null,
    toWallet: type === "transfer" ? toWallet : null,
    date: transactionDate.value,
    note: note.value.trim(),
  };

  if (editingTransactionId) {
    const transactionIndex = transactions.findIndex(function (item) {
      return item.id === editingTransactionId;
    });

    if (transactionIndex !== -1) {
      transactions[transactionIndex] = transactionData;
    }
  } else {
    transactions.push(transactionData);
  }

  saveTransactions();

  updateDashboard();
  renderTransactionHistory();

  alert(
    editingTransactionId
      ? "Transaction updated successfully!"
      : "Transaction saved successfully!",
  );

  closeTransactionModal();
}

transactionForm.addEventListener("submit", processTransaction);

// ==========================================
// 20. APPLICATION INITIALIZATION
// ==========================================

loadTransactions();

transactionDate.value = getTodayDate();

updateDashboard();
renderTransactionHistory();
