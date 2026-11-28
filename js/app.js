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

// ==========================================
// 2. INITIAL DATA
// ==========================================

const initialBalances = {
  savings: 1000000,
  spending: 500000,
};

const STORAGE_KEY = "pocketFlowTransactions";

let transactions = [];

// ==========================================
// 3. LOCALSTORAGE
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

  if (savedTransactions === null) {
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
// 4. DATE HELPER
// ==========================================

function getTodayDate() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatTransactionDate(date) {
  const transactionDate = new Date(date + "T00:00:00");

  return transactionDate.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// ==========================================
// 5. MODAL
// ==========================================

function openTransactionModal() {
  transactionModal.classList.add("active");
}

function closeTransactionModal() {
  transactionModal.classList.remove("active");
  resetTransactionForm();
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
// 6. TRANSACTION CATEGORIES
// ==========================================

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

// ==========================================
// 7. DYNAMIC WALLET FIELDS
// ==========================================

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
// 9. TRANSACTION VALIDATION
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

  return true;
}

// ==========================================
// 10. WALLET BALANCE CALCULATION
// ==========================================

function calculateWalletBalances() {
  const balances = {
    savings: initialBalances.savings,
    spending: initialBalances.spending,
  };

  transactions.forEach(function (transaction) {
    if (transaction.type === "income") {
      balances[transaction.wallet] += transaction.amount;
    }

    if (transaction.type === "expense") {
      balances[transaction.wallet] -= transaction.amount;
    }

    if (transaction.type === "transfer") {
      balances[transaction.fromWallet] -= transaction.amount;
      balances[transaction.toWallet] += transaction.amount;
    }
  });

  return balances;
}

// ==========================================
// 11. CURRENCY FORMAT
// ==========================================

function formatCurrency(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

// ==========================================
// 12. UPDATE DASHBOARD BALANCES
// ==========================================

function updateDashboardBalances() {
  const balances = calculateWalletBalances();

  const totalBalance = balances.savings + balances.spending;

  totalBalanceElement.textContent = formatCurrency(totalBalance);
  savingsBalanceElement.textContent = formatCurrency(balances.savings);
  spendingBalanceElement.textContent = formatCurrency(balances.spending);
}

// ==========================================
// 13. TRANSACTION DESCRIPTION
// ==========================================

function getTransactionDescription(transaction) {
  if (transaction.type === "transfer") {
    const from = transaction.fromWallet === "savings" ? "Savings" : "Spending";

    const to = transaction.toWallet === "savings" ? "Savings" : "Spending";

    return `${from} → ${to}`;
  }

  if (!transaction.category) {
    return transaction.type;
  }

  return (
    transaction.category.charAt(0).toUpperCase() + transaction.category.slice(1)
  );
}

// ==========================================
// 14. RENDER RECENT TRANSACTIONS
// ==========================================

function renderRecentTransactions() {
  recentTransactionsElement.innerHTML = "";

  if (transactions.length === 0) {
    recentTransactionsElement.innerHTML = `
      <p class="empty-transactions">No transactions yet.</p>
    `;

    return;
  }

  // Display the five latest transactions
  const recentTransactions = [...transactions].reverse().slice(0, 5);

  recentTransactions.forEach(function (transaction) {
    const item = document.createElement("div");

    item.className = "transaction-item";

    const isIncome = transaction.type === "income";
    const isExpense = transaction.type === "expense";

    const iconClass = isIncome
      ? "income-icon"
      : isExpense
        ? "expense-icon"
        : "transfer-icon";

    const iconSymbol = isIncome ? "+" : isExpense ? "-" : "↔";

    const amountPrefix = isIncome ? "+" : isExpense ? "-" : "";

    const transactionLabel = isIncome
      ? "Income"
      : isExpense
        ? "Expense"
        : "Transfer";

    const walletLabel =
      transaction.type === "transfer"
        ? getTransactionDescription(transaction)
        : transaction.wallet === "savings"
          ? "Savings"
          : "Spending";

    const description = getTransactionDescription(transaction);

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

      <span class="amount ${isIncome ? "income-amount" : isExpense ? "expense-amount" : ""}">
        ${amountPrefix} ${formatCurrency(transaction.amount)}
      </span>
    `;

    item.querySelector("h4").textContent = transaction.note || description;

    item.querySelector("p").textContent =
      `${transactionLabel} · ${formatTransactionDate(transaction.date)} · ${walletLabel}`;

    recentTransactionsElement.appendChild(item);
  });
}

// ==========================================
// 15. MONTHLY SUMMARY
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
      monthlyIncome += transaction.amount;
    }

    if (transaction.type === "expense") {
      monthlyExpenses += transaction.amount;
    }
  });

  // Monthly Overview
  monthlyIncomeElement.textContent = formatCurrency(monthlyIncome);
  monthlyExpensesElement.textContent = formatCurrency(monthlyExpenses);

  // Summary Cards
  monthlyIncomeCardElement.textContent = formatCurrency(monthlyIncome);
  monthlyExpensesCardElement.textContent = formatCurrency(monthlyExpenses);
}

// ==========================================
// 16. UPDATE ALL DASHBOARD DATA
// ==========================================

function updateDashboard() {
  updateDashboardBalances();
  renderRecentTransactions();
  updateMonthlySummary();
}

// ==========================================
// 17. PROCESS TRANSACTION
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

  const date = transactionDate.value;

  if (!date) {
    alert("Please select a transaction date.");
    return;
  }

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

  const newTransaction = {
    id: crypto.randomUUID(),
    type: type,
    amount: amount,
    category: type === "transfer" ? null : category.value,
    wallet: wallet,
    fromWallet: fromWallet,
    toWallet: toWallet,
    date: date,
    note: note.value.trim(),
  };

  transactions.push(newTransaction);

  // Save data
  saveTransactions();

  // Refresh dashboard
  updateDashboard();

  alert("Transaction saved successfully!");

  closeTransactionModal();
}

transactionForm.addEventListener("submit", processTransaction);

// ==========================================
// 18. APPLICATION INITIALIZATION
// ==========================================

loadTransactions();

transactionDate.value = getTodayDate();

updateDashboard();
