// API Configuration
const API_CONFIG = {
  BASE_URL: "http://localhost:8069",
  TIMEOUT: 10000,
  HEADERS: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
};

// Global state
let currentUser = null;
let userAccounts = [];
let userPayees = [];
let userTransactions = [];
let authToken = null;
let branches = [];

// Dummy Data
const DUMMY_ACCOUNTS = [
  { accno: 1001, type: "Savings", balance: 50000, branch: { branchid: 1, branchname: "Downtown Branch" } },
  { accno: 1002, type: "Current", balance: 120000, branch: { branchid: 2, branchname: "Central Plaza Branch" } },
];

const DUMMY_TRANSACTIONS = [
  { date: "2025-07-15T10:00:00Z", type: "CREDIT", amount: 10000, balanceAmt: 50000, description: "Salary Deposit" },
  { date: "2025-07-14T14:30:00Z", type: "DEBIT", amount: -2500, balanceAmt: 40000, description: "Grocery Shopping" },
  { date: "2025-07-13T09:15:00Z", type: "CREDIT", amount: 5000, balanceAmt: 42500, description: "Freelance Payment" },
];

const DUMMY_BRANCHES = [
  { branchid: 1, branchname: "Downtown Branch", ifsc: "ORAC0001001", address: "123 Main Street, Downtown" },
  { branchid: 2, branchname: "Central Plaza Branch", ifsc: "ORAC0001002", address: "456 Central Avenue, City Center" },
  { branchid: 3, branchname: "North Plaza Branch", ifsc: "ORAC0001003", address: "789 North Street, North Plaza" },
];

// Initialize application
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initParallaxEffects();
  initScrollAnimations();
  loadBranches();

  // Close mobile menu when clicking on links
  document.querySelectorAll(".nav-menu a").forEach((link) => {
    link.addEventListener("click", () => {
      document.querySelector(".nav-menu").classList.remove("show");
    });
  });

  // Close modals when clicking outside
  window.onclick = (event) => {
    const modals = document.querySelectorAll(".modal");
    modals.forEach((modal) => {
      if (event.target === modal) {
        modal.style.display = "none";
      }
    });
  };

  // Ensure login form submission is handled
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", handleLogin);
  }

  // Ensure logout button is handled
  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", AuthService.logout);
  }

  toggleLoginButtons(false);
});

// Closing function
function closeForm() {
  document.querySelectorAll(".form-popup").forEach(form => {
    form.style.display = "none";
  });
  const signupForm = document.getElementById("signup-form");
  if (signupForm) {
    signupForm.style.display = "none";
  }
  const passwordForm = document.getElementById("set-password-form");
  if (passwordForm) {
    passwordForm.style.display = "none";
  }
}

// Parallax and Animation Effects
function initParallaxEffects() {
  const heroParticles = document.getElementById("heroParticles");
  if (heroParticles) {
    for (let i = 0; i < 50; i++) {
      const particle = document.createElement("div");
      particle.className = "particle";
      particle.style.left = Math.random() * 100 + "%";
      particle.style.animationDelay = Math.random() * 8 + "s";
      particle.style.animationDuration = 8 + Math.random() * 4 + "s";
      heroParticles.appendChild(particle);
    }
  }

  window.addEventListener("scroll", () => {
    const scrolled = window.pageYOffset;
    const parallaxElements = document.querySelectorAll(".parallax");

    parallaxElements.forEach((element, index) => {
      const speed = 0.5 + index * 0.1;
      const yPos = -(scrolled * speed);
      element.style.transform = `translateY(${yPos}px)`;
    });

    const header = document.querySelector(".main-header");
    if (header) {
      if (scrolled > 100) {
        header.classList.add("scrolled");
      } else {
        header.classList.remove("scrolled");
      }
    }
  });
}

// Intersection Observer for scroll animations
function initScrollAnimations() {
  const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px",
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("revealed");
      }
    });
  }, observerOptions);

  document.querySelectorAll(".reveal, .reveal-left, .reveal-right, .reveal-scale").forEach((el) => {
    observer.observe(el);
  });

  const serviceCards = document.querySelectorAll(".service-card");
  serviceCards.forEach((card, index) => {
    card.style.animationDelay = `${index * 0.2}s`;
  });
}

// Theme Management
function toggleTheme() {
  const body = document.body;
  const currentTheme = body.getAttribute("data-theme");
  const newTheme = currentTheme === "dark" ? "light" : "dark";

  body.setAttribute("data-theme", newTheme);
  localStorage.setItem("theme", newTheme);

  const themeToggle = document.querySelector(".theme-toggle");
  if (themeToggle) {
    themeToggle.textContent = newTheme === "dark" ? "☀️" : "🌙";
  }
}

function initTheme() {
  const savedTheme = localStorage.getItem("theme") || "light";
  document.body.setAttribute("data-theme", savedTheme);

  const themeToggle = document.querySelector(".theme-toggle");
  if (themeToggle) {
    themeToggle.textContent = savedTheme === "dark" ? "☀️" : "🌙";
  }
}

// Mobile menu toggle
function toggleMenu() {
  const navMenu = document.querySelector(".nav-menu");
  if (navMenu) {
    navMenu.classList.toggle("show");
  }
}

// API Client
class APIClient {
  static async makeRequest(url, options = {}) {
    const defaultOptions = {
      method: "GET",
      headers: { ...API_CONFIG.HEADERS },
      timeout: API_CONFIG.TIMEOUT,
    };

    if (authToken) {
      defaultOptions.headers["Authorization"] = `Bearer ${authToken}`;
    }

    const finalOptions = { ...defaultOptions, ...options };

    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}${url}`, finalOptions);
      console.log("Response status:", response.status, "for URL:", url); // Debug log
      console.log("Content-Type:", response.headers.get("content-type")); // Debug log

      if (!response.ok) {
        const errorText = await response.text();
        if (response.status === 401) {
          console.warn("Unauthorized request");
          throw new Error("Invalid Customer ID or Password");
        }
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
      }

      const contentType = response.headers.get("content-type");
      if (response.status === 204 || !response.body) {
        return { success: true, message: "Success" }; // Handle empty response
      }
      if (contentType && contentType.includes("application/json")) {
        try {
          return await response.json();
        } catch (error) {
          console.warn("Failed to parse JSON, treating as text:", error);
          return { success: false, message: await response.text() };
        }
      }
      return { success: false, message: await response.text() }; // Handle plain text response
    } catch (error) {
      console.error("API request failed:", error);
      throw error;
    }
  }
}

// Auth Service
class AuthService {
  static async login(custid, loginPassword) {
    try {
      const response = await APIClient.makeRequest("/login", {
        method: "POST",
        body: JSON.stringify({
          custid: custid,
          password: loginPassword,
        }),
      });
      if (!response.success || !response.custid) {
        return { success: false, message: response.message || "Invalid Customer ID or Password" };
      }
      // Fetch customer info to get the name
      const customerInfo = await APIClient.makeRequest(`/customerinfo/${custid}`);
      if (customerInfo.success && customerInfo.name) {
        currentUser = { custid: response.custid, name: customerInfo.name };
      } else {
        currentUser = { custid: response.custid, name: `User ${response.custid}` }; // Fallback if name fetch fails
      }
      localStorage.setItem("currentUser", JSON.stringify(currentUser));
      // No token since JWT is not used
      return { success: true, user: currentUser };
    } catch (error) {
      console.error("Login error:", error);
      return { success: false, message: error.message || "Login failed" };
    }
  }

  static logout() {
    authToken = null;
    localStorage.removeItem("authToken");
    currentUser = null;
    localStorage.removeItem("currentUser");
    userAccounts = [];
    userPayees = [];
    userTransactions = [];
    const dashboard = document.getElementById("dashboard");
    if (dashboard) dashboard.style.display = "none";
    document.getElementById("homepage") && (document.getElementById("homepage").style.display = "block");
    toggleLoginButtons(false);
    const loginModal = document.getElementById("loginModal");
    if (loginModal) loginModal.style.display = "none";
    console.log("✅ Logged out successfully");
  }
}

// Customer Service
class CustomerService {
  static async updateProfile(profileData) {
    try {
      const response = await APIClient.makeRequest(`/customerinfo/${currentUser?.custid}`, {
        method: "PUT",
        body: JSON.stringify(profileData),
      });
      return { success: true, data: response };
    } catch (error) {
      console.error("Error updating profile:", error);
      return { success: false, message: "Failed to update profile: " + error.message };
    }
  }

  static async changePassword(passwordData) {
    try {
      const customerId = currentUser?.custid || passwordData.customerId;
      if (!customerId) throw new Error("Customer ID is undefined");
      console.log("Payload being sent to backend:", {
        currentPassword: passwordData.oldPassword,
        newPassword: passwordData.newPassword,
      });

      const response = await APIClient.makeRequest(
        `/login/customer/${customerId}/password`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            currentPassword: passwordData.oldPassword,
            newPassword: passwordData.newPassword,
          }),
        }
      );

      return { success: true, message: response.message || "Password changed." };
    } catch (error) {
      console.error("Error changing password:", error);
      return { success: false, message: "Failed to change password: " + error.message };
    }
  }
}

// Account Service
class AccountService {
  static async getAccountsByCustomerId(customerId) {
    console.log("Fetching accounts for customerId:", customerId);
    return userAccounts.length > 0 ? userAccounts : DUMMY_ACCOUNTS;
  }

  static async createAccount(accountData) {
    try {
      console.log("Creating account with data:", accountData);
      if (!currentUser?.custid) {
        throw new Error("User must be logged in to create an account");
      }

      if (!accountData.type || !accountData.accountBranch) {
        throw new Error("Account type and branch are required");
      }

      const branchId = parseInt(accountData.accountBranch);
      const selectedBranch = DUMMY_BRANCHES.find((branch) => branch.branchid === branchId);
      if (!selectedBranch) {
        throw new Error(`Invalid branch ID: ${branchId}. Available branch IDs are: ${DUMMY_BRANCHES.map(b => b.branchid).join(", ")}`);
      }

      const maxAccNo = userAccounts.length > 0
        ? Math.max(...userAccounts.map(acc => acc.accno))
        : Math.max(...DUMMY_ACCOUNTS.map(acc => acc.accno));
      const newAccNo = maxAccNo + 1;

      const newAccount = {
        accno: newAccNo,
        type: accountData.type,
        balance: 0.0,
        branch: {
          branchid: selectedBranch.branchid,
          branchname: selectedBranch.branchname,
        },
      };

      userAccounts.push(newAccount);
      console.log("New account created:", newAccount);
      return { success: true, data: newAccount, message: "Account created successfully" };
    } catch (error) {
      console.error("Error creating account:", error.message);
      return { success: false, message: "Failed to create account: " + error.message };
    }
  }

  static async getTransactions(accountId, filters = {}) {
    return DUMMY_TRANSACTIONS.filter(txn => {
      let matches = true;
      if (filters.type) matches = matches && txn.type === filters.type;
      if (filters.dateFrom) matches = matches && new Date(txn.date) >= new Date(filters.dateFrom);
      if (filters.dateTo) matches = matches && new Date(txn.date) <= new Date(filters.dateTo);
      return matches;
    });
  }
}

// Transaction Service
class TransactionService {
  static async transfer(transferData) {
    try {
      console.log("Simulating transfer:", transferData);
      const dummyResponse = {
        transactionId: Math.floor(Math.random() * 1000000),
        status: "SUCCESS",
        date: new Date().toISOString(),
      };
      userTransactions.push({
        date: dummyResponse.date,
        type: "DEBIT",
        amount: -Number.parseFloat(transferData.amount),
        balanceAmt: DUMMY_ACCOUNTS.find(acc => acc.accno === Number.parseInt(transferData.fromAccount)).balance - Number.parseFloat(transferData.amount),
        description: transferData.description || "Fund Transfer",
      });
      return { success: true, data: dummyResponse, message: "Transaction Successful" };
    } catch (error) {
      console.error("Error processing transfer:", error);
      return { success: false, message: "Transfer failed: " + error.message };
    }
  }
}

// Payee Service
class PayeeService {
  static async getPayeesByCustomerId(customerId) {
    try {
      return await APIClient.makeRequest(`/payees/customer/${customerId}`);
    } catch (error) {
      console.error("Error fetching payees:", error);
      return [];
    }
  }

  static async createPayee(payeeData) {
    try {
      console.log("Sending payee data to backend:", JSON.stringify({
        name: payeeData.name,
        bank: payeeData.bank,
        ifsc: payeeData.ifsc,
        accno: payeeData.accno,
        custid: currentUser?.custid,
      }));
      const response = await APIClient.makeRequest("/payees", {
        method: "POST",
        body: JSON.stringify({
          name: payeeData.name,
          bank: payeeData.bank,
          ifsc: payeeData.ifsc,
          accno: payeeData.accno,
          custid: currentUser?.custid,
        }),
      });
      return { success: true, data: response };
    } catch (error) {
      console.error("Error creating payee:", error);
      return { success: false, message: "Failed to add payee: " + error.message };
    }
  }

  static async updatePayee(payeeId, payeeData) {
    try {
      console.log(JSON.stringify({
        name: payeeData.payeeName,
        bank: payeeData.payeeBank,
        ifsc: payeeData.payeeIfsc,
        accno: payeeData.payeeAccno,
        payeeid: payeeId,
        custid: currentUser?.custid,
      }));
      const response = await APIClient.makeRequest(`/payees/${payeeId}`, {
        method: "PUT",
        body: JSON.stringify({
          name: payeeData.payeeName,
          bank: payeeData.payeeBank,
          ifsc: payeeData.payeeIfsc,
          accno: payeeData.payeeAccno,
          payeeid: payeeId,
          custid: currentUser?.custid,
        }),
      });
      return { success: true, data: response };
    } catch (error) {
      console.error("Error updating payee:", error);
      return { success: false, message: "Failed to update payee: " + error.message };
    }
  }

  static async deletePayee(payeeId) {
    console.log("🧨 Deleting Payee ID:", payeeId);
    try {
      const response = await APIClient.makeRequest(`/payees/${payeeId}`, {
        method: "DELETE",
      });
      console.log("Delete response:", response); // Debug log
      let message = "Payee deleted successfully.";
      if (typeof response === "object" && response.message) {
        message = response.message;
      } else if (typeof response === "string") {
        message = response;
      }
      return {
        success: true,
        message: message,
      };
    } catch (error) {
      console.error("❌ Error in deletePayee:", error);
      return { success: false, message: "Failed to delete payee: " + error.message };
    }
  }
}

// Branch Service
class BranchService {
  static async getAllBranches() {
    try {
      return DUMMY_BRANCHES;
    } catch (error) {
      console.error("Error fetching branches:", error);
      return [];
    }
  }
}

// Modal Functions
function openLoginModal() {
  const loginModal = document.getElementById("loginModal");
  if (loginModal) loginModal.style.display = "block";
}

function closeLoginModal() {
  const loginModal = document.getElementById("loginModal");
  if (loginModal) {
    loginModal.style.display = "none";
    document.getElementById("loginForm")?.reset();
  }
}

function showAccountModal() {
  const accountModal = document.getElementById("accountModal");
  if (accountModal) {
    accountModal.style.display = "block";
    populateBranchSelect();
  }
}

function closeAccountModal() {
  const accountModal = document.getElementById("accountModal");
  if (accountModal) {
    accountModal.style.display = "none";
    document.getElementById("accountForm")?.reset();
  }
}

function showPayeeModal(payee = null) {
  const modal = document.getElementById("payeeModal");
  const title = document.getElementById("payeeModalTitle");
  const form = document.getElementById("payeeForm");

  if (modal && title && form) {
    if (payee) {
      title.textContent = "Edit Payee";
      document.getElementById("payeeId").value = payee.payeeid;
      document.getElementById("payeeName").value = payee.name;
      document.getElementById("payeeBank").value = payee.bank;
      document.getElementById("payeeIfsc").value = payee.ifsc;
      document.getElementById("payeeAccno").value = payee.accno;
    } else {
      title.textContent = "Add Payee";
      form.reset();
      document.getElementById("payeeId").value = "";
    }
    modal.style.display = "block";
  }
}

function closePayeeModal() {
  const modal = document.getElementById("payeeModal");
  if (modal) {
    modal.style.display = "none";
    document.getElementById("payeeForm")?.reset();
  }
}

// Dashboard Functions
function showSection(sectionName, clickedBtn = null) {
  document.querySelectorAll(".dashboard-section").forEach((section) => {
    section.classList.remove("active");
  });

  const section = document.getElementById(`${sectionName}-section`);
  if (section) section.classList.add("active");

  document.querySelectorAll(".dashboard-nav .btn").forEach((btn) => {
    btn.classList.remove("btn-primary");
    btn.classList.add("btn-secondary");
  });

  if (clickedBtn) {
    clickedBtn.classList.remove("btn-secondary");
    clickedBtn.classList.add("btn-primary");
  } else {
    const defaultBtn = document.querySelector(`.dashboard-nav .btn[data-section="${sectionName}"]`);
    if (defaultBtn) {
      defaultBtn.classList.remove("btn-secondary");
      defaultBtn.classList.add("btn-primary");
    }
  }

  switch (sectionName) {
    case "accounts":
      loadAccounts();
      break;
    case "transfer":
      loadTransferData();
      break;
    case "payees":
      loadPayees();
      break;
    case "transactions":
      loadTransactions();
      break;
    case "profile":
      loadProfile();
      break;
  }
}

async function loadDashboard(custId) {
  console.log("🔄 Loading dashboard for", custId);

  const mainElement = document.querySelector("main");
  if (mainElement) mainElement.style.display = "none";

  const dashboard = document.getElementById("dashboard");
  if (dashboard) dashboard.style.display = "block";

  try {
    // 🟢 Fetch customer info first
    currentUser = await fetchCustomerById(custId);
    if (currentUser) {
      document.getElementById("customerName").textContent = currentUser.name;
      localStorage.setItem("currentUser", JSON.stringify(currentUser));
    } else {
      document.getElementById("customerName").textContent = "Customer";
    }

    userAccounts = await AccountService.getAccountsByCustomerId(custId);
    userPayees = await PayeeService.getPayeesByCustomerId(custId);

    populateAccountSelects();
    populatePayeeSelect();

    if (userAccounts.length > 0) {
      const primaryAccount = userAccounts[0];
      document.getElementById("balance-amount").textContent = "*****";
      document.getElementById("balance-amount").setAttribute("data-balance", primaryAccount.balance);
      document.getElementById("accountDetails").textContent =
        `Account No: ${primaryAccount.accno} | ${primaryAccount.type}`;

      const transactions = await AccountService.getTransactions(primaryAccount.accno);
      displayRecentTransactions(transactions.slice(0, 5));
    }

    showSection("overview");
  } catch (error) {
    console.error("❌ Error loading dashboard:", error);
    alert("Error loading dashboard. Please try again.");
  }
}

async function fetchCustomerById(custId) {
  try {
    const response = await fetch(`http://localhost:8069/customerinfo/${custId}`);
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("❌ Failed to fetch customer info:", error);
    return null;
  }
}

async function loadAccounts() {
  const accountsList = document.getElementById("accountsList");
  if (accountsList) {
    accountsList.innerHTML = "";

    userAccounts.forEach((account) => {
      const accountCard = document.createElement("div");
      accountCard.className = "account-card";
      accountCard.innerHTML = `
        <div class="account-type">${account.type} Account</div>
        <div class="account-number">Account No: ${account.accno}</div>
        <div class="account-balance-card">₹${account.balance.toLocaleString()}</div>
        <div class="account-actions">
          <button class="btn btn-primary" data-accountno="${account.accno}">View Transactions</button>
          <button class="btn btn-secondary" data-accountno="${account.accno}">Transfer</button>
        </div>
      `;
      accountsList.appendChild(accountCard);

      // Attach event listeners
      const viewButton = accountCard.querySelector(`button[data-accountno="${account.accno}"]:first-child`);
      const transferButton = accountCard.querySelector(`button[data-accountno="${account.accno}"]:last-child`);
      if (viewButton) {
        viewButton.addEventListener("click", () => viewAccountTransactions(account.accno));
      }
      if (transferButton) {
        transferButton.addEventListener("click", () => transferFromAccount(account.accno));
      }
    });
  }
}

async function loadTransferData() {
  populateAccountSelects();
  populatePayeeSelect();
}

async function loadPayees() {
  const payeesList = document.getElementById("payeesList");
  if (payeesList) {
    payeesList.innerHTML = ""; // Clear existing list

    try {
      userPayees = await PayeeService.getPayeesByCustomerId(currentUser?.custid);
      if (!userPayees || userPayees.length === 0) {
        payeesList.innerHTML = '<p style="color: var(--text-secondary);">No payees found</p>';
        return;
      }

      userPayees.forEach((payee) => {
        const payeeCard = document.createElement("div");
        payeeCard.className = "payee-card";
        payeeCard.innerHTML = `
          <div class="payee-name">${payee.name}</div>
          <div class="payee-details">Bank: ${payee.bank}</div>
          <div class="payee-details">IFSC: ${payee.ifsc}</div>
          <div class="payee-details">Account: ${payee.accno}</div>
          <div class="payee-actions">
            <button class="btn btn-primary" data-payeeid="${payee.payeeid}">Transfer</button>
            <button class="btn btn-outline" data-payeeid="${payee.payeeid}">Delete</button>
          </div>
        `;
        payeesList.appendChild(payeeCard);

        // Attach event listeners
        const transferButton = payeeCard.querySelector(`button[data-payeeid="${payee.payeeid}"]:first-child`);
        const deleteButton = payeeCard.querySelector(`button[data-payeeid="${payee.payeeid}"]:last-child`);
        if (transferButton) {
          transferButton.addEventListener("click", () => window.transferToPayee(payee.payeeid));
        }
        if (deleteButton) {
          deleteButton.addEventListener("click", () => window.deletePayee(payee.payeeid));
        }
      });
    } catch (error) {
      console.error("Error loading payees:", error);
      payeesList.innerHTML = '<p style="color: var(--text-secondary);">Error loading payees</p>';
    }
  }
}

async function loadTransactions() {
  const accountFilter = document.getElementById("accountFilter");
  if (accountFilter) {
    accountFilter.innerHTML = '<option value="">All Accounts</option>';

    userAccounts.forEach((account) => {
      const option = document.createElement("option");
      option.value = account.accno;
      option.textContent = `${account.accno} - ${account.type}`;
      accountFilter.appendChild(option);
    });

    await filterTransactions();
  }
}

async function loadProfile() {
  if (currentUser) {
    const nameEl = document.getElementById("profileName");
    if (nameEl) nameEl.value = currentUser.name || "";
    const emailEl = document.getElementById("profileEmail");
    if (emailEl) emailEl.value = currentUser.email || "";
    const dobEl = document.getElementById("profileDob");
    if (dobEl) dobEl.value = currentUser.dob || "";
    const aadharEl = document.getElementById("profileAadhar");
    if (aadharEl) aadharEl.value = currentUser.aadharNumber || "";
    const panEl = document.getElementById("profilePan");
    if (panEl) panEl.value = currentUser.pan || "";
    const addressEl = document.getElementById("profileAddress");
    if (addressEl) addressEl.value = currentUser.address || "";
  }
}

// Event Handlers
async function handleLogin(event) {
  event.preventDefault();
  const custId = document.getElementById("custid")?.value.trim();
  const password = document.getElementById("password")?.value.trim();

  if (!custId || !password) {
    alert("Please enter both Customer ID and Password.");
    return;
  }

  const loginBtn = event.target.querySelector('button[type="submit"]');
  if (loginBtn) {
    loginBtn.classList.add("loading");
    loginBtn.textContent = "Logging in...";
  }

  try {
    const result = await AuthService.login(custId, password);
    if (result.success) {
      closeLoginModal();
      await loadDashboard(custId);
      toggleLoginButtons(true);
    } else {
      alert(result.message || "Invalid Customer ID or Password. Please try again.");
    }
  } catch (error) {
    console.error("Login error:", error);
    alert("Login failed: " + error.message);
  } finally {
    if (loginBtn) {
      loginBtn.classList.remove("loading");
      loginBtn.textContent = "Login";
    }
  }
}

function toggleLoginButtons(isLoggedIn) {
  const loginBtn = document.getElementById("loginBtn");
  const logoutBtn = document.getElementById("logoutBtn");

  if (loginBtn && logoutBtn) {
    loginBtn.style.display = isLoggedIn ? "none" : "inline-block";
    logoutBtn.style.display = isLoggedIn ? "inline-block" : "none";
  }
}

async function handleTransfer(event) {
  event.preventDefault();

  if (!confirm('Are you sure you want to complete this transfer?')) {
    return;
  }

  const formData = new FormData(event.target);
  const transferData = Object.fromEntries(formData);

  if (!transferData.fromAccount || !transferData.amount) {
    alert("Please fill in all required fields");
    return;
  }

  let toAccount = null;
  if (transferData.transferType === "internal" || transferData.transferType === "external") {
    toAccount = transferData.toAccount;
  } else if (transferData.transferType === "payee") {
    const selectedPayee = userPayees.find((p) => p.payeeid == transferData.payeeSelect);
    toAccount = selectedPayee?.accno;
  }

  if (!toAccount) {
    alert("Please specify destination account");
    return;
  }

  const transferBtn = event.target.querySelector('button[type="submit"]');
  if (transferBtn) {
    transferBtn.classList.add("loading");
    transferBtn.textContent = "Processing...";
  }

  try {
    const result = await TransactionService.transfer({
      ...transferData,
      toAccount: toAccount,
    });

    if (result.success) {
      alert(result.message || "✅ Transaction Successful");
      event.target.reset();
      document.getElementById("transferSummary").innerHTML = "<p>Fill the form to see transfer summary</p>";
      await loadDashboard(currentUser?.custid);
    } else {
      alert("❌ " + result.message);
    }
  } catch (error) {
    console.error("Transfer failed:", error);
    alert("Transfer failed: " + error.message);
  } finally {
    if (transferBtn) {
      transferBtn.classList.remove("loading");
      transferBtn.textContent = "Transfer Money";
    }
  }
}

async function handleAccountUpdate(event) {
  event.preventDefault();
  const form = event.target;
  const formData = new FormData(form);
  const accountData = Object.fromEntries(formData);

  console.log("Form data received:", accountData);

  if (!currentUser?.custid) {
    console.error("No current user found:", currentUser);
    alert("Please log in to create an account.");
    return;
  }

  if (!accountData.type || !accountData.accountBranch) {
    console.error("Missing required fields:", accountData);
    alert("Please select an account type and branch.");
    return;
  }

  const submitBtn = form.querySelector('button[type="submit"]');
  if (submitBtn) {
    submitBtn.classList.add("loading");
    submitBtn.textContent = "Creating...";
  }

  try {
    const result = await AccountService.createAccount(accountData);
    if (result.success) {
      alert(result.message || "Account created successfully!");
      if (typeof closeAccountModal === "function") closeAccountModal();
      else console.warn("closeAccountModal is not defined");
      userAccounts = await AccountService.getAccountsByCustomerId(currentUser.custid);
      if (typeof loadAccounts === "function") loadAccounts();
      else console.warn("loadAccounts is not defined");
      if (typeof populateAccountSelects === "function") populateAccountSelects();
      else console.warn("populateAccountSelects is not defined");
    } else {
      alert(result.message);
    }
  } catch (error) {
    console.error("Error in handleAccountUpdate:", error);
    alert("Failed to create account: " + error.message);
  } finally {
    if (submitBtn) {
      submitBtn.classList.remove("loading");
      submitBtn.textContent = "Create Account";
    }
  }
}

async function handlePayeeSubmit(event) {
  event.preventDefault();
  const formData = new FormData(event.target);
  const payeeData = Object.fromEntries(formData);
  const payeeId = payeeData.payeeid;

  console.log("Payee form data:", payeeData);

  const submitBtn = event.target.querySelector('button[type="submit"]');
  if (submitBtn) {
    submitBtn.classList.add("loading");
    submitBtn.textContent = payeeId ? "Updating..." : "Adding...";
  }

  try {
    let result;
    if (payeeId) {
      result = await PayeeService.updatePayee(payeeId, payeeData);
    } else {
      result = await PayeeService.createPayee(payeeData);
    }

    if (result.success) {
      alert(`Payee ${payeeId ? "updated" : "added"} successfully!`);
      closePayeeModal();
      userPayees = await PayeeService.getPayeesByCustomerId(currentUser?.custid);
      loadPayees();
      populatePayeeSelect();
    } else {
      alert(result.message);
    }
  } catch (error) {
    console.error("Error in handlePayeeSubmit:", error);
    alert(`Failed to ${payeeId ? "update" : "add"} payee: ${error.message}`);
  } finally {
    if (submitBtn) {
      submitBtn.classList.remove("loading");
      submitBtn.textContent = "Save Payee";
    }
  }
}

async function handleProfileUpdate(event) {
  event.preventDefault();
  const formData = new FormData(event.target);
  const profileData = Object.fromEntries(formData);

  const submitBtn = event.target.querySelector('button[type="submit"]');
  if (submitBtn) {
    submitBtn.classList.add("loading");
    submitBtn.textContent = "Updating...";
  }

  try {
    const result = await CustomerService.updateProfile(profileData);
    if (result.success) {
      alert("Profile updated successfully!");
      currentUser = { ...currentUser, ...profileData };
    } else {
      alert(result.message);
    }
  } catch (error) {
    console.error("Error updating profile:", error);
    alert("Failed to update profile: " + error.message);
  } finally {
    if (submitBtn) {
      submitBtn.classList.remove("loading");
      submitBtn.textContent = "Update Profile";
    }
  }
}

async function handlePasswordChange(event) {
  event.preventDefault();

  const formData = new FormData(event.target);
  const data = Object.fromEntries(formData);

  console.log("🔐 Form Data: ", data);

  if (data.newPassword !== data.confirmPassword) {
    alert("New passwords do not match");
    return;
  }

  const submitBtn = event.target.querySelector('button[type="submit"]');
  submitBtn.classList.add("loading");
  submitBtn.textContent = "Changing...";

  try {
    const result = await CustomerService.changePassword({
      oldPassword: data.oldPassword,
      newPassword: data.newPassword,
      confirmPassword: data.confirmPassword,
    });

    if (result.success) {
      alert("✅ Password changed successfully!");
      event.target.reset();
    } else {
      alert("❌ " + result.message);
    }
  } catch (error) {
    console.error("❌ Error changing password:", error);
    alert("Failed to change password: " + error.message);
  } finally {
    submitBtn.classList.remove("loading");
    submitBtn.textContent = "Change Password";
  }
}

function handleContactForm(event) {
  event.preventDefault();
  const formData = new FormData(event.target);
  const contactData = Object.fromEntries(formData);

  const submitBtn = event.target.querySelector('button[type="submit"]');
  if (submitBtn) {
    submitBtn.classList.add("loading");
    submitBtn.textContent = "Sending...";
  }

  setTimeout(() => {
    alert("Message sent successfully! We will get back to you soon.");
    event.target.reset();
    if (submitBtn) {
      submitBtn.classList.remove("loading");
      submitBtn.textContent = "Send Message";
    }
  }, 2000);
}

function handleTransferTypeChange() {
  const transferType = document.getElementById("transferType")?.value;
  const toAccountGroup = document.getElementById("toAccountGroup");
  const payeeGroup = document.getElementById("payeeGroup");
  const ifscGroup = document.getElementById("ifscGroup");

  if (toAccountGroup && payeeGroup && ifscGroup) {
    toAccountGroup.style.display = "none";
    payeeGroup.style.display = "none";
    ifscGroup.style.display = "none";

    if (transferType === "internal" || transferType === "external") {
      toAccountGroup.style.display = "block";
      if (transferType === "external") {
        ifscGroup.style.display = "block";
      }
    } else if (transferType === "payee") {
      payeeGroup.style.display = "block";
    }

    updateTransferSummary();
  }
}

// Utility Functions
function populateAccountSelects() {
  const fromAccountSelect = document.getElementById("fromAccount");
  if (fromAccountSelect) {
    fromAccountSelect.innerHTML = "";

    userAccounts.forEach((account) => {
      const option = document.createElement("option");
      option.value = account.accno;
      option.textContent = `${account.accno} - ${account.type} (₹${account.balance.toLocaleString()})`;
      fromAccountSelect.appendChild(option);
    });
  }
}

function populatePayeeSelect() {
  const payeeSelect = document.getElementById("payeeSelect");
  if (payeeSelect) {
    payeeSelect.innerHTML = '<option value="">Select Payee</option>';

    userPayees.forEach((payee) => {
      const option = document.createElement("option");
      option.value = payee.payeeid;
      option.textContent = `${payee.name} - ${payee.bank}`;
      payeeSelect.appendChild(option);
    });
  }
}

async function populateBranchSelect() {
  const branchSelect = document.getElementById("accountBranch");
  if (branchSelect) {
    branchSelect.innerHTML = '<option value="">Select Branch</option>';

    branches.forEach((branch) => {
      const option = document.createElement("option");
      option.value = branch.branchid;
      option.textContent = `${branch.branchname} - ${branch.ifsc}`;
      branchSelect.appendChild(option);
    });
  }
}

async function loadBranches() {
  branches = DUMMY_BRANCHES;
  await populateBranchSelect();
}

function updateTransferSummary() {
  const form = document.getElementById("transferForm");
  const summaryDiv = document.getElementById("transferSummary");

  if (form && summaryDiv) {
    const formData = new FormData(form);
    const data = Object.fromEntries(formData);

    if (data.fromAccount && data.amount && data.transferType) {
      const fromAccount = userAccounts.find((acc) => acc.accno == data.fromAccount);
      let summary = `
        <div style="margin-bottom: 15px;">
          <strong>From:</strong> ${fromAccount?.accno} - ${fromAccount?.type}<br>
          <strong>Amount:</strong> ₹${Number.parseFloat(data.amount || 0).toLocaleString()}
        </div>
      `;

      if (data.transferType === "payee" && data.payeeSelect) {
        const payee = userPayees.find((p) => p.payeeid == data.payeeSelect);
        summary += `<div><strong>To:</strong> ${payee?.name} (${payee?.bank})</div>`;
      } else if (data.toAccount) {
        summary += `<div><strong>To Account:</strong> ${data.toAccount}</div>`;
      }

      if (data.description) {
        summary += `<div><strong>Description:</strong> ${data.description}</div>`;
      }

      summaryDiv.innerHTML = summary;
    } else {
      summaryDiv.innerHTML = "<p>Fill the form to see transfer summary</p>";
    }
  }
}

function displayRecentTransactions(transactions) {
  const container = document.getElementById("recentTransactions");
  if (container) {
    container.innerHTML = "";

    if (transactions.length === 0) {
      container.innerHTML = '<p style="color: var(--text-secondary);">No recent transactions</p>';
      return;
    }

    transactions.forEach((txn) => {
      const txnElement = document.createElement("div");
      txnElement.className = "transaction-item";
      txnElement.innerHTML = `
        <div>
          <strong>${new Date(txn.date).toLocaleDateString()}</strong><br>
          <small style="color: var(--text-secondary);">${txn.type} - ${txn.description || "Transaction"}</small>
        </div>
        <div class="transaction-amount ${txn.amount > 0 ? "positive" : "negative"}">
          ${txn.amount > 0 ? "+" : ""}₹${Math.abs(txn.amount).toLocaleString()}
        </div>
      `;
      container.appendChild(txnElement);
    });
  }
}

async function filterTransactions() {
  const accountFilter = document.getElementById("accountFilter")?.value;
  const typeFilter = document.getElementById("typeFilter")?.value;
  const dateFromFilter = document.getElementById("dateFromFilter")?.value;
  const dateToFilter = document.getElementById("dateToFilter")?.value;
  const transactionsList = document.getElementById("transactionsList");

  if (transactionsList) {
    transactionsList.innerHTML =
      '<div class="transaction-row transaction-header"><div>Date</div><div>Type</div><div>Amount</div><div>Balance</div><div>Description</div></div>';

    try {
      let allTransactions = [];

      if (accountFilter) {
        const transactions = await AccountService.getTransactions(accountFilter, {
          type: typeFilter,
          dateFrom: dateFromFilter,
          dateTo: dateToFilter,
        });
        allTransactions = transactions;
      } else {
        for (const account of userAccounts) {
          const transactions = await AccountService.getTransactions(account.accno, {
            type: typeFilter,
            dateFrom: dateFromFilter,
            dateTo: dateToFilter,
          });
          allTransactions = [...allTransactions, ...transactions];
        }
      }

      allTransactions.sort((a, b) => new Date(b.date) - new Date(a.date));

      allTransactions.forEach((txn) => {
        const row = document.createElement("div");
        row.className = "transaction-row";
        row.innerHTML = `
          <div>${new Date(txn.date).toLocaleDateString()}</div>
          <div><span class="transaction-amount ${txn.type === "CREDIT" ? "positive" : "negative"}">${txn.type}</span></div>
          <div class="transaction-amount ${txn.amount > 0 ? "positive" : "negative"}">
            ${txn.amount > 0 ? "+" : ""}₹${Math.abs(txn.amount).toLocaleString()}
          </div>
          <div>₹${txn.balanceAmt.toLocaleString()}</div>
          <div>${txn.description || "Transaction"}</div>
        `;
        transactionsList.appendChild(row);
      });

      if (allTransactions.length === 0) {
        const noDataRow = document.createElement("div");
        noDataRow.className = "transaction-row";
        noDataRow.innerHTML =
          '<div colspan="5" style="text-align: center; color: var(--text-secondary);">No transactions found</div>';
        transactionsList.appendChild(noDataRow);
      }
    } catch (error) {
      console.error("Error filtering transactions:", error);
    }
  }
}

// Branch Functions
function findBranchCode() {
  const branchName = document.getElementById("branchName")?.value.toLowerCase();
  const resultDiv = document.getElementById("branchResult");

  if (branchName && resultDiv) {
    const branch = DUMMY_BRANCHES.find(
      (b) => b.branchname.toLowerCase().includes(branchName)
    );

    if (branch) {
      resultDiv.className = "branch-result success";
      resultDiv.innerHTML = `
        <strong>${branch.branchname}</strong><br>
        Branch Code: <strong>${branch.branchid}</strong><br>
        IFSC: <strong>${branch.ifsc}</strong><br>
        Address: ${branch.address}
      `;
    } else {
      resultDiv.className = "branch-result error";
      resultDiv.innerHTML = "Branch not found. Please check the branch name and try again.";
    }

    resultDiv.style.display = "block";
  }
}

// Additional Functions
function viewAccountTransactions(accountNo) {
  showSection("transactions");
  const filterEl = document.getElementById("accountFilter");
  if (filterEl) filterEl.value = accountNo;

  filterTransactions();
}

function transferFromAccount(accountNo) {
  showSection("transfer");
  const fromAccountEl = document.getElementById("fromAccount");
  if (fromAccountEl) fromAccountEl.value = accountNo;
}

window.transferToPayee = function (payeeId) {
  showSection("transfer");
  const typeEl = document.getElementById("transferType");
  if (typeEl) typeEl.value = "payee";
  handleTransferTypeChange();
  const payeeEl = document.getElementById("payeeSelect");
  if (payeeEl) payeeEl.value = payeeId;
};

window.deletePayee = async function (payeeId) {
  if (confirm("Are you sure you want to delete this payee?")) {
    const deleteButton = document.querySelector(`button[data-payeeid="${payeeId}"]`);
    if (deleteButton) {
      deleteButton.classList.add("loading");
      deleteButton.textContent = "Deleting...";
    }

    try {
      const result = await PayeeService.deletePayee(payeeId);
      if (result.success) {
        alert(result.message);
        userPayees = await PayeeService.getPayeesByCustomerId(currentUser?.custid);
        loadPayees();
        populatePayeeSelect();
      } else {
        alert(`Failed to delete payee: ${result.message}`);
      }
    } catch (error) {
      console.error("Delete payee error:", error);
      alert(`Error deleting payee: ${error.message}`);
    } finally {
      if (deleteButton) {
        deleteButton.classList.remove("loading");
        deleteButton.textContent = "Delete";
      }
    }
  }
};

// Add event listeners for form changes
document.addEventListener("DOMContentLoaded", () => {
  const transferForm = document.getElementById("transferForm");
  if (transferForm) {
    transferForm.addEventListener("input", updateTransferSummary);
    transferForm.addEventListener("change", updateTransferSummary);
  }
});

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]:not([href="#"])').forEach((anchor) => {
  anchor.addEventListener("click", function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute("href"));
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
});

// Balance Toggle
let isBalanceVisible = false;
const balanceAmount = document.getElementById("balance-amount");
const eyeIcon = document.getElementById("eye-icon");

if (balanceAmount && eyeIcon) {
  eyeIcon.addEventListener("click", () => {
    isBalanceVisible = !isBalanceVisible;
    const actualBalance = balanceAmount.getAttribute("data-balance");
    balanceAmount.textContent = isBalanceVisible
      ? `₹${parseFloat(actualBalance).toLocaleString()}`
      : "*****";
    eyeIcon.classList.toggle("fa-eye");
    eyeIcon.classList.toggle("fa-eye-slash");
  });
}

// Signup
function startSignup(event) {
  if (event) event.preventDefault();

  console.log("✅ startSignup triggered");

  const loginModal = document.getElementById("loginModal");
  if (loginModal) loginModal.style.display = "none";

  const signupForm = document.getElementById("signup-form");
  if (!signupForm) {
    console.error("❌ signup-form element not found!");
    return;
  }

  signupForm.style.display = "block";
  signupForm.style.visibility = "visible";
  signupForm.style.opacity = "1";

  const passwordForm = document.getElementById("set-password-form");
  if (passwordForm) passwordForm.style.display = "none";
}

// Run all setup after DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  const signupBtn = document.getElementById("signup-btn");
  if (signupBtn) signupBtn.addEventListener("click", startSignup);

  const personalForm = document.getElementById("personal-info-form");
  if (personalForm) {
    personalForm.addEventListener("submit", async function (e) {
      e.preventDefault();

      const formData = new FormData(e.target);
      const data = Object.fromEntries(formData.entries());

      try {
        const response = await APIClient.makeRequest("/customerinfo/register", {
          method: "POST",
          body: JSON.stringify(data),
        });

        if (!response.success) {
          throw new Error(response.message || "Registration failed");
        }

        const customerId = response.custid;
        alert("Personal details saved! Your Customer ID is: " + customerId);
        localStorage.setItem("registeredCustomerId", customerId);

        const signupFormEl = document.getElementById("signup-form");
        if (signupFormEl) signupFormEl.style.display = "none";

        const setPwdFormEl = document.getElementById("set-password-form");
        if (setPwdFormEl) setPwdFormEl.style.display = "block";

        console.log("Attempt to show password form...");
      } catch (error) {
        console.error("❌ Error submitting personal info:", error);
        alert("An error occurred while registering: " + error.message);
      }
    });
  }

  const passwordForm = document.getElementById("password-form");
  if (passwordForm) {
    passwordForm.addEventListener("submit", async function (e) {
      e.preventDefault();

      const formData = new FormData(e.target);
      const data = Object.fromEntries(formData.entries());

      const customerId = localStorage.getItem("registeredCustomerId") || data.customerId;
      const mode = data.mode || "setup";

      console.log("🔑 Mode:", mode);
      console.log("📌 customerId:", customerId);

      if (!customerId) {
        alert("Customer ID missing.");
        return;
      }

      if (data.newPassword !== data.confirmPassword) {
        alert("New passwords do not match.");
        return;
      }

      try {
        let response;
        if (mode === "change") {
          response = await APIClient.makeRequest(`/login/customer/${customerId}/password`, {
            method: "PUT",
            body: JSON.stringify({
              currentPassword: data.oldPassword,
              newPassword: data.newPassword,
            }),
          });
        } else {
          response = await APIClient.makeRequest(`/login/${customerId}/set-password`, {
            method: "POST",
            body: JSON.stringify({
              loginPassword: data.newPassword,
            }),
          });
        }

        if (!response.success) {
          throw new Error(response.message || "Failed to set password");
        }

        alert("✅ Password saved successfully!");
        window.location.href = "http://localhost:8069";
      } catch (error) {
        console.error("❌ Error saving password:", error);
        alert("An error occurred: " + error.message);
      }
    });
  }
});