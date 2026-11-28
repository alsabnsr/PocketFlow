/* ================================
   1. GET HTML ELEMENTS
================================ */

// Modal elements
const openModalButton = document.getElementById("openTransactionModal");
const closeModalButton = document.getElementById("closeTransactionModal");
const transactionModal = document.getElementById("transactionModal");

// Form elements
const transactionForm = document.getElementById("transactionForm");
const transactionType = document.getElementById("transactionType");
const category = document.getElementById("category");
const categoryGroup = document.getElementById("categoryGroup");
const walletFields = document.getElementById("walletFields");

/* ================================
   2. TRANSACTION MODAL
================================ */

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
  if (event.key === "Escape") {
    closeTransactionModal();
  }
});

/* ================================
   3. CATEGORY DATA
================================ */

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

/* ================================
   4. UPDATE CATEGORY
================================ */

function updateCategory(type) {
  // Reset category options
  category.innerHTML = '<option value="">Select category</option>';

  // Get categories based on transaction type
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

/* ================================
   5. UPDATE WALLET FIELDS
================================ */

function updateWalletFields(type) {
  // Available wallet options
  const walletOptions = `
        <option value="">Select wallet</option>
        <option value="savings">Savings</option>
        <option value="spending">Spending</option>
    `;

  // Income: Select destination wallet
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

  // Expense: Select source wallet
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

  // Transfer: Select source and destination wallets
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

/* ================================
   6. TRANSACTION TYPE EVENT
================================ */

transactionType.addEventListener("change", function () {
  const selectedType = transactionType.value;

  // Update category
  updateCategory(selectedType);

  // Update wallet fields
  updateWalletFields(selectedType);
});

/* ================================
   7. RESET TRANSACTION FORM
================================ */

function resetTransactionForm() {
  // Reset all form values
  transactionForm.reset();

  // Restore category field
  categoryGroup.style.display = "flex";
  category.required = true;

  category.innerHTML = '<option value="">Select category</option>';

  // Clear dynamic wallet fields
  walletFields.innerHTML = "";
}
