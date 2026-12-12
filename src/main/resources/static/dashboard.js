const API = "/api/transactions";

let csrfToken = "";
let editingId = null;

const form = document.getElementById("transactionForm");
const message = document.getElementById("message");
const addBtn = document.getElementById("addBtn");

const cancelBtn = document.createElement("button");

cancelBtn.type = "button";
cancelBtn.textContent = "Cancel Edit";
cancelBtn.style.background = "#64748b";
cancelBtn.style.marginLeft = "10px";
cancelBtn.hidden = true;

addBtn.after(cancelBtn);

cancelBtn.onclick = () => {
    resetForm();
    message.textContent = "";
};

function formatMoney(cents) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(cents / 100);
}

function setToday() {

    const today = new Date();

    document.getElementById("date").value =
        today.getFullYear() + "-" +
        String(today.getMonth() + 1).padStart(2, "0") + "-" +
        String(today.getDate()).padStart(2, "0");
}

function resetForm() {

    editingId = null;

    form.reset();

    setToday();

    addBtn.textContent = "Add Transaction";

    cancelBtn.hidden = true;
}

async function request(url, options = {}) {

    const response = await fetch(url, options);

    if (response.redirected) {
        window.location.href = "/login";
        throw new Error("Please login again.");
    }

    if (!response.ok) {
        throw new Error("Request failed: " + response.status);
    }

    return response;
}

async function initialize() {

    try {

        const response = await request("/register?csrf");

        const data = await response.json();

        csrfToken = data.token;

        const csrf = document.getElementById("csrf");

        csrf.name = data.parameterName;
        csrf.value = data.token;

        document.getElementById("logoutBtn").disabled = false;

        setToday();

        await loadTransactions();

        addBtn.disabled = false;

    } catch (error) {

        message.textContent = error.message;
    }
}

async function loadTransactions() {

    const response = await request(API);

    const transactions = await response.json();
    renderExpenseChart(transactions);
    renderMonthlyChart(transactions);
    await loadBudget();

    const table = document.getElementById("transactionTable");

    table.replaceChildren();

    let income = 0;
    let expense = 0;

    transactions.forEach(transaction => {

        const cents = Math.round(
            Number(transaction.amount) * 100
        );

        if (transaction.type === "INCOME") {
            income += cents;
        } else {
            expense += cents;
        }

        const row = document.createElement("tr");

        const values = [
            transaction.transactionDate,
            transaction.type,
            transaction.category,
            transaction.description || "-",
            formatMoney(cents)
        ];

        values.forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);
        });

        const action = document.createElement("td");

        const editBtn = document.createElement("button");

        editBtn.textContent = "Edit";
        editBtn.style.background = "#2563eb";
        editBtn.style.marginRight = "8px";

        editBtn.onclick = () => editTransaction(transaction);

        const deleteBtn = document.createElement("button");

        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";

        deleteBtn.onclick = () => deleteTransaction(transaction.id);

        action.appendChild(editBtn);
        action.appendChild(deleteBtn);

        row.appendChild(action);

        table.appendChild(row);
    });

    if (transactions.length === 0) {

        const row = table.insertRow();

        const cell = row.insertCell();

        cell.colSpan = 6;

        cell.textContent = "No transactions yet.";
    }

    document.getElementById("totalIncome").textContent =
        formatMoney(income);

    document.getElementById("totalExpense").textContent =
        formatMoney(expense);

    document.getElementById("balance").textContent =
        formatMoney(income - expense);
}

function editTransaction(transaction) {

    editingId = transaction.id;

    document.getElementById("type").value =
        transaction.type;

    document.getElementById("amount").value =
        transaction.amount;

    document.getElementById("category").value =
        transaction.category;

    document.getElementById("description").value =
        transaction.description || "";

    document.getElementById("date").value =
        transaction.transactionDate;

    addBtn.textContent = "Update Transaction";

    cancelBtn.hidden = false;

    message.style.color = "#2563eb";

    message.textContent = "Editing selected transaction.";

    form.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}

form.addEventListener("submit", async function (event) {

    event.preventDefault();

    addBtn.disabled = true;

    message.textContent = "";

    const transaction = {

        type: document.getElementById("type").value,

        amount: Number(
            document.getElementById("amount").value
        ),

        category: document.getElementById("category").value,

        description: document.getElementById("description").value,

        transactionDate: document.getElementById("date").value
    };

    const isEditing = editingId !== null;

    const url = isEditing
        ? API + "/" + editingId
        : API;

    try {

        await request(url, {

            method: isEditing ? "PUT" : "POST",

            headers: {
                "Content-Type": "application/json",
                "X-CSRF-TOKEN": csrfToken
            },

            body: JSON.stringify(transaction)
        });

        resetForm();

        await loadTransactions();

        message.style.color = "green";

        message.textContent = isEditing
            ? "Transaction updated successfully."
            : "Transaction added successfully.";

    } catch (error) {

        message.style.color = "red";

        message.textContent = error.message;

    } finally {

        addBtn.disabled = false;
    }
});

async function deleteTransaction(id) {

    if (!confirm("Do you want to delete this transaction?")) {
        return;
    }

    try {

        await request(API + "/" + id, {

            method: "DELETE",

            headers: {
                "X-CSRF-TOKEN": csrfToken
            }
        });

        if (editingId === id) {
            resetForm();
        }

        await loadTransactions();

        message.style.color = "green";

        message.textContent = "Transaction deleted successfully.";

    } catch (error) {

        message.style.color = "red";

        message.textContent = error.message;
    }
}

let expenseChart = null;

function renderExpenseChart(transactions) {

    if (typeof Chart === "undefined") {
        return;
    }

    const categories = new Map();

    transactions.forEach(transaction => {

        if (transaction.type === "EXPENSE") {

            const category = transaction.category.trim();
            const amount = Math.round(Number(transaction.amount) * 100);

            categories.set(
                category,
                (categories.get(category) || 0) + amount
            );
        }
    });

    if (expenseChart) {
        expenseChart.destroy();
    }

    expenseChart = new Chart(
        document.getElementById("expenseChart"),
        {
            type: "pie",

            data: {
                labels: Array.from(categories.keys()),

                datasets: [{
                    data: Array.from(categories.values())
                        .map(amount => amount / 100),

                    backgroundColor: [
                        "#059669",
                        "#2563eb",
                        "#f59e0b",
                        "#dc2626",
                        "#8b5cf6",
                        "#06b6d4"
                    ],

                    borderWidth: 2,
                    borderColor: "#ffffff"
                }]
            },

            options: {
                responsive: true,

                plugins: {
                    legend: {
                        position: "bottom"
                    },

                    tooltip: {
                        callbacks: {
                            label: context =>
                                context.label + ": " +
                                formatMoney(
                                    Math.round(context.parsed * 100)
                                )
                        }
                    }
                }
            }
        }
    );
}

const BUDGET_API = "/api/budgets";

const budgetForm = document.getElementById("budgetForm");
const budgetMonth = document.getElementById("budgetMonth");
const budgetAmount = document.getElementById("budgetAmount");
const budgetBtn = document.getElementById("budgetBtn");
const budgetStatus = document.getElementById("budgetStatus");

function setCurrentMonth() {

    const today = new Date();

    budgetMonth.value =
        today.getFullYear() + "-" +
        String(today.getMonth() + 1).padStart(2, "0");
}

function getSelectedMonth() {

    const [year, month] = budgetMonth.value.split("-");

    return {
        month: Number(month),
        year: Number(year)
    };
}

function displayBudget(data) {

    const money = amount =>
        formatMoney(Math.round(Number(amount) * 100));

    document.getElementById("monthlyBudget").textContent =
        money(data.budget);

    document.getElementById("budgetSpent").textContent =
        money(data.spent);

    document.getElementById("budgetRemaining").textContent =
        money(data.remaining);

    document.getElementById("budgetCard").textContent =
        data.status === "NOT_SET"
            ? "Not set" : money(data.budget);

    document.getElementById("budgetProgress").value =
        Math.min(Number(data.percentage), 100);

    document.getElementById("budgetPercentage").textContent =
        data.percentage + "%";

    budgetAmount.value =
        data.status === "NOT_SET" ? "" : data.budget;

    const remaining =
        document.getElementById("budgetRemaining");

    remaining.style.color =
        Number(data.remaining) < 0 ? "#dc2626" : "#059669";

    switch (data.status) {

        case "SAFE":
            budgetStatus.textContent = "Within Budget";
            budgetStatus.style.color = "#059669";
            break;

        case "WARNING":
            budgetStatus.textContent = "Warning: Budget limit approaching!";
            budgetStatus.style.color = "#d97706";
            break;

        case "REACHED":
            budgetStatus.textContent = "Budget Limit Reached!";
            budgetStatus.style.color = "#dc2626";
            break;

        case "EXCEEDED":
            budgetStatus.textContent = "Budget Exceeded!";
            budgetStatus.style.color = "#dc2626";
            break;

        default:
            budgetStatus.textContent = "Budget not set";
            budgetStatus.style.color = "#64748b";
    }
}

async function loadBudget() {

    if (!budgetMonth.value) {
        return;
    }

    const selected = budgetMonth.value;
    const { month, year } = getSelectedMonth();

    try {

        const response = await request(
            BUDGET_API + "?month=" + month + "&year=" + year
        );

        const data = await response.json();

        if (budgetMonth.value === selected) {
            displayBudget(data);
        }

    } catch (error) {

        budgetStatus.textContent = "Unable to load budget.";
        budgetStatus.style.color = "red";
    }
}

budgetForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    budgetBtn.disabled = true;

    const { month, year } = getSelectedMonth();

    const budget = {
        amount: Number(budgetAmount.value),
        month: month,
        year: year
    };

    try {

        await request(BUDGET_API, {

            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "X-CSRF-TOKEN": csrfToken
            },

            body: JSON.stringify(budget)
        });

        await loadBudget();

    } catch (error) {

        budgetStatus.textContent = error.message;
        budgetStatus.style.color = "red";

    } finally {

        budgetBtn.disabled = false;
    }
});

budgetMonth.addEventListener("change", loadBudget);

let monthlyChart = null;
let reportTransactions = [];

const reportYear = document.getElementById("reportYear");

function renderMonthlyChart(transactions) {

    reportTransactions = transactions;

    const currentYear = new Date().getFullYear();

    const selectedYear = Number(
        reportYear.value || currentYear
    );

    const years = new Set([currentYear]);

    transactions.forEach(transaction => {
        years.add(
            Number(transaction.transactionDate.substring(0, 4))
        );
    });

    reportYear.replaceChildren();

    [...years].sort((a, b) => b - a).forEach(year => {

        const option = document.createElement("option");

        option.value = year;
        option.textContent = year;

        reportYear.appendChild(option);
    });

    reportYear.value = years.has(selectedYear)
        ? selectedYear : currentYear;

    const year = Number(reportYear.value);

    const income = Array(12).fill(0);
    const expenses = Array(12).fill(0);

    transactions.forEach(transaction => {

        const [transactionYear, month] =
            transaction.transactionDate.split("-").map(Number);

        if (transactionYear !== year) {
            return;
        }

        const amount = Math.round(
            Number(transaction.amount) * 100
        );

        if (transaction.type === "INCOME") {
            income[month - 1] += amount;
        } else {
            expenses[month - 1] += amount;
        }
    });

    if (typeof Chart === "undefined") {
        return;
    }

    if (monthlyChart) {
        monthlyChart.destroy();
    }

    monthlyChart = new Chart(
        document.getElementById("monthlyChart"),
        {
            type: "bar",

            data: {
                labels: [
                    "Jan", "Feb", "Mar", "Apr",
                    "May", "Jun", "Jul", "Aug",
                    "Sep", "Oct", "Nov", "Dec"
                ],

                datasets: [
                    {
                        label: "Income",
                        data: income.map(value => value / 100),
                        backgroundColor: "#059669",
                        borderRadius: 5
                    },
                    {
                        label: "Expenses",
                        data: expenses.map(value => value / 100),
                        backgroundColor: "#dc2626",
                        borderRadius: 5
                    }
                ]
            },

            options: {
                responsive: true,

                scales: {
                    y: {
                        beginAtZero: true,

                        ticks: {
                            callback: value =>
                                "₹" + value.toLocaleString("en-IN")
                        }
                    }
                },

                plugins: {
                    legend: {
                        position: "bottom"
                    },

                    tooltip: {
                        callbacks: {
                            label: context =>
                                context.dataset.label + ": " +
                                formatMoney(
                                    Math.round(context.parsed.y * 100)
                                )
                        }
                    }
                }
            }
        }
    );
}

reportYear.addEventListener("change", () => {
    renderMonthlyChart(reportTransactions);
});

setCurrentMonth();

initialize().then(() => {
    if (csrfToken) {
        budgetBtn.disabled = false;
    }
});
document.getElementById("downloadReportBtn")
    .addEventListener("click", downloadReport);

function downloadReport() {

    const year = Number(reportYear.value);

    const months = [
        "January", "February", "March",
        "April", "May", "June",
        "July", "August", "September",
        "October", "November", "December"
    ];

    const income = Array(12).fill(0);
    const expenses = Array(12).fill(0);

    reportTransactions.forEach(transaction => {

        const [transactionYear, month] =
            transaction.transactionDate.split("-").map(Number);

        if (transactionYear !== year) {
            return;
        }

        const amount = Math.round(
            Number(transaction.amount) * 100
        );

        if (transaction.type === "INCOME") {
            income[month - 1] += amount;
        } else {
            expenses[month - 1] += amount;
        }
    });

    const rows = [
        ["Month", "Income (INR)", "Expenses (INR)", "Balance (INR)"]
    ];

    let totalIncome = 0;
    let totalExpenses = 0;

    function decimal(amount) {
        return (amount / 100).toFixed(2);
    }

    months.forEach((month, index) => {

        rows.push([
            month,
            decimal(income[index]),
            decimal(expenses[index]),
            decimal(income[index] - expenses[index])
        ]);

        totalIncome += income[index];
        totalExpenses += expenses[index];
    });

    rows.push([
        "Total",
        decimal(totalIncome),
        decimal(totalExpenses),
        decimal(totalIncome - totalExpenses)
    ]);

    const csv = rows
        .map(row => row.join(","))
        .join("\r\n");

    const blob = new Blob(
        ["\uFEFF", csv],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "expense-report-" + year + ".csv";

    document.body.appendChild(link);

    link.click();

    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}