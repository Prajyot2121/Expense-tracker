 const STORAGE_KEY = 'expenseTrackerTransactions';
        const THEME_KEY = 'expenseTrackerTheme';

        let transactions = [];
        let currentTheme = localStorage.getItem(THEME_KEY) || 'light-mode';

        // --- DOM ELEMENTS ---
        const body = document.body;
        const themeToggle = document.getElementById('theme-toggle');
        const themeIcon = document.getElementById('theme-icon');
        const form = document.getElementById('transaction-form');
        const list = document.getElementById('transaction-list');
        const netBalanceEl = document.getElementById('net-balance');
        const totalIncomeEl = document.getElementById('total-income');
        const totalExpensesEl = document.getElementById('total-expenses');
        const categoryFilter = document.getElementById('category-filter');

        // --- VALIDATION ELEMENTS ---
        const amountInput = document.getElementById('amount');
        const descriptionInput = document.getElementById('description');
        const dateInput = document.getElementById('date');
        const amountError = document.getElementById('amount-error');
        const descriptionError = document.getElementById('description-error');
        const dateError = document.getElementById('date-error');

        // --- CURRENCY FORMATTING (Updated for Indian Rupees) ---
        const formatter = new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 2,
        });

        // --- DATA PERSISTENCE (Local Storage) ---
        function saveTransactions() {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
        }

        function loadTransactions() {
            const storedTransactions = localStorage.getItem(STORAGE_KEY);
            transactions = storedTransactions ? JSON.parse(storedTransactions) : [];
            updateUI();
        }

        // --- THEME MANAGEMENT ---
        function setTheme(mode) {
            body.className = mode;
            themeIcon.className = mode === 'dark-mode' ? 'bx bxs-sun' : 'bx bxs-moon';
            localStorage.setItem(THEME_KEY, mode);
            currentTheme = mode;
        }

        function toggleTheme() {
            const newTheme = currentTheme === 'light-mode' ? 'dark-mode' : 'light-mode';
            setTheme(newTheme);
        }

        // --- CALCULATIONS ---
        function calculateSummary() {
            const income = transactions
                .filter(t => t.type === 'income')
                .reduce((acc, t) => acc + t.amount, 0);

            const expenses = transactions
                .filter(t => t.type === 'expense')
                .reduce((acc, t) => acc + t.amount, 0);

            const netBalance = income - expenses;

            // Format and display using the Rupees formatter
            netBalanceEl.textContent = formatter.format(netBalance);
            totalIncomeEl.textContent = formatter.format(income);
            totalExpensesEl.textContent = formatter.format(expenses);
            
            // Highlight net balance color
            if (netBalance > 0) {
                netBalanceEl.style.color = 'var(--income-color)';
            } else if (netBalance < 0) {
                netBalanceEl.style.color = 'var(--expense-color)';
            } else {
                netBalanceEl.style.color = 'var(--primary-color)';
            }
        }

        // --- RENDERING ---
        function addTransactionToDOM(transaction) {
            const item = document.createElement('li');
            item.classList.add('transaction-item');

            const amountClass = transaction.type === 'expense' ? 'trans-expense' : 'trans-income';
            
            // Note: The formatter handles the currency symbol and sign automatically
            const formattedAmount = formatter.format(transaction.type === 'expense' ? -Math.abs(transaction.amount) : Math.abs(transaction.amount));
            
            const formattedDate = new Date(transaction.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

            item.innerHTML = `
                <span class="trans-date">${formattedDate}</span>
                <span class="trans-desc">${transaction.description}</span>
                <span class="trans-category category-${transaction.category}">${transaction.category}</span>
                <span class="trans-amount ${amountClass}">${formattedAmount}</span>
                <button class="delete-btn" onclick="deleteTransaction(${transaction.id})" aria-label="Delete transaction">
                    <i class='bx bx-trash'></i>
                </button>
            `;

            list.appendChild(item);
        }
        
        function filterTransactions() {
            const selectedCategory = categoryFilter.value;
            list.innerHTML = '';
            
            const filtered = transactions.filter(t => {
                if (selectedCategory === 'all') return true;
                return t.category === selectedCategory;
            });
            
            if (filtered.length === 0) {
                list.innerHTML = `<li style="text-align: center; padding: 20px; color: var(--text-light);">No transactions found for this category.</li>`;
            } else {
                filtered.forEach(addTransactionToDOM);
            }
        }

        function updateUI() {
            filterTransactions(); 
            calculateSummary();
            saveTransactions();
        }
        
        // --- VALIDATION ---
        function validateForm(date, description, amount) {
            let isValid = true;
            
            // Reset errors
            amountError.textContent = '';
            descriptionError.textContent = '';
            dateError.textContent = '';

            if (!date) {
                dateError.textContent = 'Please select a date.';
                isValid = false;
            }
            
            if (description.trim() === '') {
                descriptionError.textContent = 'Description cannot be empty.';
                isValid = false;
            }

            if (isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
                amountError.textContent = 'Amount must be a positive number.';
                isValid = false;
            }
            
            return isValid;
        }

        // --- EVENT HANDLERS ---
        function addTransaction(e) {
            e.preventDefault();

            const date = dateInput.value;
            const description = descriptionInput.value;
            const type = document.getElementById('type').value;
            const category = document.getElementById('category').value;
            let amount = parseFloat(amountInput.value);

            if (!validateForm(date, description, amount)) {
                return;
            }

            const newTransaction = {
                id: Date.now(),
                date,
                description,
                category,
                // Always store the absolute, positive value for the amount
                amount: Math.abs(amount), 
                type
            };

            transactions.push(newTransaction);
            updateUI();

            // Clear form fields
            form.reset();
            // Set date to today's date after reset
            document.getElementById('date').valueAsDate = new Date();
        }

        // Global function for onclick in the DOM
        window.deleteTransaction = function(id) {
            transactions = transactions.filter(t => t.id !== id);
            updateUI();
        };

        // --- INITIALIZATION ---
        function init() {
            // Set initial theme
            setTheme(currentTheme);
            
            // Set default date to today
            document.getElementById('date').valueAsDate = new Date();
            
            // Load and render transactions
            loadTransactions();
            
            // Event Listeners
            form.addEventListener('submit', addTransaction);
            themeToggle.addEventListener('click', toggleTheme);
            categoryFilter.addEventListener('change', filterTransactions);
        }

        init();