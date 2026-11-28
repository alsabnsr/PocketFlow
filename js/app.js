/* =================================
   1. GET HTML ELEMENTS
================================= */

// Modal elements
const openModalButton = document.getElementById("openTransactionModal");
const closeModalButton = document.getElementById("closeTransactionModal");
const transactionModal = document.getElementById("transactionModal");

// Form elements
const transactionForm = document.getElementById("transactionForm");
const transactionType = document.getElementById("transactionType");
const amountInput = document.getElementById("amount");
const category = document.getElementById("category");
const categoryGroup = document.getElementById("categoryGroup");
const walletFields = document.getElementById("walletFields");
const transactionDate = document.getElementById("transactionDate");
const noteInput = document.getElementById("note");

// Dashboard balance elements
const totalBalanceElement = document.getElementById("totalBalance");
const savingsBalanceElement = document.getElementById("savingsBalance");
const spendingBalanceElement = document.getElementById("spendingBalance");

/* =================================
   2. TRANSACTION DATA
================================= */

// Temporary transaction storage
let transactions = [];

/* =================================
   3. INITIAL WALLET BALANCES
================================= */

const initialBalances = {
  savings: 1000000,
  spending: 500000,
};

/* =================================
   4. TRANSACTION MODAL
================================= */

// Open modal
openModalButton.addEventListener("click", function () {
  transactionModal.classList.add("active");
});

// Close modal
function closeTransactionModal() {
  transactionModal.classList.remove("active");
  resetTransactionForm();
}

// Close button
closeModalButton.addEventListener("click", closeTransactionModal);

// Close when clicking outside
transactionModal.addEventListener("click", function (event) {
  if (event.target === transactionModal) {
    closeTransactionModal();
  }
});

// Close with Escape key
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && transactionModal.classList.contains("active")) {
    closeTransactionModal();
  }
});

/* =================================
   5. CATEGORY DATA
================================= */

const categories = {
  income: [
    { value: "allowance", label: "Weekly Allowance" },
    { value: "gift", label: "Gift" },
    { value: "freelance", label: "Freelance" },
    { value: "other", label: "Other" },
  ],

  expense: [
    { value: "food", label: "Food" },
    { value: "transport", label: "Transportation" },
    { value: "shopping", label: "Shopping" },
    { value: "entertainment", label: "Entertainment" },
    { value: "bills", label: "Bills" },
    { value: "health", label: "Health" },
    { value: "emergency", label: "Emergency" },
    { value: "other", label: "Other" },
  ],
};

/* =================================
   6. UPDATE CATEGORY
================================= */

function updateCategory(type) {
  // Reset category options
  category.innerHTML = '<option value="">Select category</option>';

  const selectedCategories = categories[type];

  // Hide category for transfer
  if (!selectedCategories) {
    categoryGroup.style.display = "none";
    category.required = false;

    return;
  }

  // Show category for income and expense
  categoryGroup.style.display = "flex";
  category.required = true;

  // Generate category options
  selectedCategories.forEach(function (item) {
    const option = document.createElement("option");

    option.value = item.value;
    option.textContent = item.label;

    category.appendChild(option);
  });
}

/* =================================
   7. UPDATE WALLET FIELDS
================================= */

function updateWalletFields(type) {
  const walletOptions = `
        <option value="">Select wallet</option>
        <option value="savings">Savings</option>
        <option value="spending">Spending</option>
    `;

  // Income
  if (type === "income") {
    walletFields.innerHTML = `
            <div class="form-group">

                <label for="wallet">Destination Wallet</label>

                <select id="wallet" required>
                    ${walletOptions}
                </select>

            </div>
        `;
  }

  // Expense
  else if (type === "expense") {
    walletFields.innerHTML = `
            <div class="form-group">

                <label for="wallet">Source Wallet</label>

                <select id="wallet" required>
                    ${walletOptions}
                </select>

            </div>
        `;
  }

  // Transfer
  else if (type === "transfer") {
    walletFields.innerHTML = `
            <div class="form-group">

                <label for="fromWallet">From Wallet</label>

                <select id="fromWallet" required>
                    ${walletOptions}
                </select>

            </div>

            <div class="form-group">

                <label for="toWallet">To Wallet</label>

                <select id="toWallet" required>
                    ${walletOptions}
                </select>

            </div>
        `;
  }

  // Clear wallet fields
  else {
    walletFields.innerHTML = "";
  }
}

/* =================================
   8. TRANSACTION TYPE EVENT
================================= */

transactionType.addEventListener("change", function () {
  const selectedType = transactionType.value;

  updateCategory(selectedType);
  updateWalletFields(selectedType);
});

/* =================================
   9. RESET TRANSACTION FORM
================================= */

function resetTransactionForm() {
  transactionForm.reset();

  categoryGroup.style.display = "flex";
  category.required = true;

  category.innerHTML = '<option value="">Select category</option>';

  walletFields.innerHTML = "";
}

/* =================================
   10. VALIDATE TRANSACTION
================================= */

function validateTransaction(type, amount, fromWallet, toWallet) {
  // Validate amount
  if (!Number.isFinite(amount) || amount <= 0) {
    alert("Please enter a valid amount.");

    return false;
  }

  // Validate transaction type
  if (!["income", "expense", "transfer"].includes(type)) {
    alert("Please select a valid transaction type.");

    return false;
  }

  // Validate category
  if ((type === "income" || type === "expense") && !category.value) {
    alert("Please select a category.");

    return false;
  }

  // Validate wallet for income and expense
  if (
    (type === "income" || type === "expense") &&
    !document.getElementById("wallet")?.value
  ) {
    alert("Please select a wallet.");

    return false;
  }

  // Validate transfer wallets
  if (type === "transfer") {
    if (!fromWallet || !toWallet) {
      alert("Please select both wallets.");

      return false;
    }

    if (fromWallet === toWallet) {
      alert("You cannot transfer money to the same wallet.");

      return false;
    }
  }

  return true;
}

/* =================================
   11. WALLET BALANCE CALCULATION
================================= */

function calculateWalletBalances() {
  // Start from initial balances
  const balances = {
    savings: initialBalances.savings,
    spending: initialBalances.spending,
  };

  // Calculate every transaction
  transactions.forEach(function (transaction) {
    // Income increases wallet balance
    if (transaction.type === "income") {
      balances[transaction.wallet] += transaction.amount;
    }

    // Expense decreases wallet balance
    else if (transaction.type === "expense") {
      balances[transaction.wallet] -= transaction.amount;
    }

    // Transfer moves money between wallets
    else if (transaction.type === "transfer") {
      balances[transaction.fromWallet] -= transaction.amount;

      balances[transaction.toWallet] += transaction.amount;
    }
  });

  return balances;
}

/* =================================
   12. FORMAT CURRENCY
================================= */

function formatCurrency(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",

    currency: "IDR",

    maximumFractionDigits: 0,
  }).format(amount);
}

/* =================================
   13. UPDATE DASHBOARD BALANCES
================================= */

function updateDashboardBalances() {
  const balances = calculateWalletBalances();

  const totalBalance = balances.savings + balances.spending;

  // Update total balance
  totalBalanceElement.textContent = formatCurrency(totalBalance);

  // Update savings balance
  savingsBalanceElement.textContent = formatCurrency(balances.savings);

  // Update spending balance
  spendingBalanceElement.textContent = formatCurrency(balances.spending);
}

/* =================================
   14. PROCESS TRANSACTION
================================= */

function processTransaction(event) {
  event.preventDefault();

  // Get common form values
  const type = transactionType.value;

  const amount = Number(amountInput.value);

  const date = transactionDate.value;

  const note = noteInput.value.trim();

  // Get wallet values
  let wallet = null;

  let fromWallet = null;

  let toWallet = null;

  if (type === "income" || type === "expense") {
    wallet = document.getElementById("wallet")?.value;
  } else if (type === "transfer") {
    fromWallet = document.getElementById("fromWallet")?.value;

    toWallet = document.getElementById("toWallet")?.value;
  }

  // Validate date
  if (!date) {
    alert("Please select a transaction date.");

    return;
  }

  // Validate transaction
  if (!validateTransaction(type, amount, fromWallet, toWallet)) {
    return;
  }

  // Create transaction object
  const newTransaction = {
    id: crypto.randomUUID(),

    type: type,

    amount: amount,

    category: type === "transfer" ? null : category.value,

    wallet: wallet,

    fromWallet: fromWallet,

    toWallet: toWallet,

    date: date,

    note: note,
  };

  // Add transaction to array
  transactions.push(newTransaction);

  // Update dashboard balances
  updateDashboardBalances();

  // Show transaction result
  console.log("Transaction successfully created:");

  console.table(transactions);

  alert(
    "Transaction successfully recorded!\n\n" +
      "Your wallet balances have been updated.",
  );

  // Close modal and reset form
  closeTransactionModal();
}

/* =================================
   15. FORM SUBMISSION EVENT
================================= */

transactionForm.addEventListener("submit", processTransaction);

/* =================================
   16. INITIALIZE DASHBOARD
================================= */

updateDashboardBalances();
