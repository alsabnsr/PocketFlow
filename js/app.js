/* =================================
   1. GET HTML ELEMENTS
================================= */

// Modal
const openModalButton = document.getElementById("openTransactionModal");
const closeModalButton = document.getElementById("closeTransactionModal");
const transactionModal = document.getElementById("transactionModal");

// Form
const transactionForm = document.getElementById("transactionForm");
const transactionType = document.getElementById("transactionType");
const amountInput = document.getElementById("amount");
const category = document.getElementById("category");
const categoryGroup = document.getElementById("categoryGroup");
const walletFields = document.getElementById("walletFields");
const transactionDate = document.getElementById("transactionDate");
const noteInput = document.getElementById("note");

/* =================================
   2. TRANSACTION DATA
================================= */

// Temporary transaction storage
let transactions = [];

/* =================================
   3. TRANSACTION MODAL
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
   4. CATEGORY DATA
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
   5. UPDATE CATEGORY
================================= */

function updateCategory(type) {
  category.innerHTML = '<option value="">Select category</option>';

  const selectedCategories = categories[type];

  // Transfer does not need a category
  if (!selectedCategories) {
    categoryGroup.style.display = "none";
    category.required = false;
    return;
  }

  categoryGroup.style.display = "flex";
  category.required = true;

  selectedCategories.forEach(function (item) {
    const option = document.createElement("option");

    option.value = item.value;
    option.textContent = item.label;

    category.appendChild(option);
  });
}

/* =================================
   6. UPDATE WALLET FIELDS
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
  } else {
    walletFields.innerHTML = "";
  }
}

/* =================================
   7. TRANSACTION TYPE EVENT
================================= */

transactionType.addEventListener("change", function () {
  const selectedType = transactionType.value;

  updateCategory(selectedType);
  updateWalletFields(selectedType);
});

/* =================================
   8. RESET TRANSACTION FORM
================================= */

function resetTransactionForm() {
  transactionForm.reset();

  categoryGroup.style.display = "flex";
  category.required = true;

  category.innerHTML = '<option value="">Select category</option>';

  walletFields.innerHTML = "";
}

/* =================================
   9. VALIDATE TRANSACTION
================================= */

function validateTransaction(type, amount, fromWallet, toWallet) {
  // Amount must be a positive number
  if (!Number.isFinite(amount) || amount <= 0) {
    alert("Please enter a valid amount.");
    return false;
  }

  // Transfer wallet validation
  if (type === "transfer") {
    if (fromWallet === toWallet) {
      alert("You cannot transfer money to the same wallet.");
      return false;
    }

    if (!fromWallet || !toWallet) {
      alert("Please select both wallets.");
      return false;
    }
  }

  return true;
}

/* =================================
   10. PROCESS TRANSACTION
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

  // Validate wallet selection
  if ((type === "income" || type === "expense") && !wallet) {
    alert("Please select a wallet.");
    return;
  }

  // Validate transaction
  if (!validateTransaction(type, amount, fromWallet, toWallet)) {
    return;
  }

  // Build transaction object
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

  // Add transaction to the array
  transactions.push(newTransaction);

  // Show result in console
  console.log("Transaction successfully created:");
  console.table(transactions);

  alert(
    "Transaction successfully recorded!\n\n" +
      "Note: This transaction is currently stored temporarily. " +
      "Permanent storage will be added in the next stage.",
  );

  // Close modal and reset form
  closeTransactionModal();
}

/* =================================
   11. FORM SUBMISSION EVENT
================================= */

transactionForm.addEventListener("submit", processTransaction);
