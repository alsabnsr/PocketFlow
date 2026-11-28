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
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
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
    console.error("Gagal membaca data transaksi:", error);
    transactions = [];
  }
}

// ==========================================
// 4. MODAL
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
// 5. TRANSACTION CATEGORIES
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
// 6. DYNAMIC WALLET FIELDS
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
// 7. FORM RESET
// ==========================================

function resetTransactionForm() {
  transactionForm.reset();

  category.innerHTML = '<option value="">Select category</option>';
  categoryGroup.style.display = "block";
  category.required = true;

  walletFields.innerHTML = "";

  transactionDate.value = new Date().toISOString().split("T")[0];
}

// ==========================================
// 8. TRANSACTION VALIDATION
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

    if (!wallet) {
      alert("Please select a wallet.");
      return false;
    }
  }

  if (type === "transfer") {
    if (!fromWallet || !toWallet) {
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
// 9. WALLET BALANCE CALCULATION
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
// 10. CURRENCY FORMAT
// ==========================================

function formatCurrency(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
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
// 12. PROCESS TRANSACTION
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

  // Save transactions to LocalStorage
  saveTransactions();

  // Recalculate dashboard balances
  updateDashboardBalances();

  console.table(transactions);

  alert("Transaction saved successfully!");

  closeTransactionModal();
}

transactionForm.addEventListener("submit", processTransaction);

// ==========================================
// 13. APPLICATION INITIALIZATION
// ==========================================

// Load previously saved transactions
loadTransactions();

// Set today's date as the default date
transactionDate.value = new Date().toISOString().split("T")[0];

// Display balances based on loaded transactions
updateDashboardBalances();
