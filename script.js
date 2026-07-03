/**
 * Finance Buddy - Core Application Controller Script Framework Matrix
 * Clean, production-ready implementation leveraging localStorage persistence & ChartJS visualization loops.
 */

document.addEventListener('DOMContentLoaded', () => {
    // Application state memory model
    let appState = {
        transactions: [],
        config: {
            monthlyBudget: 3000,
            savingsGoal: 10000,
            theme: 'dark'
        }
    };

    // Chart persistence objects
    let lineChartRef = null;
    let pieChartRef = null;
    let barChartRef = null;

    // DOM Element References Selectors Matrix
    const elements = {
        preloader: document.getElementById('preloader'),
        navItems: document.querySelectorAll('.nav-item'),
        tabContents: document.querySelectorAll('.tab-content'),
        themeToggle: document.getElementById('theme-toggle'),
        currentDate: document.getElementById('current-date'),
        exportBtn: document.getElementById('export-csv-btn'),
        openModalBtn: document.getElementById('open-modal-btn'),
        closeModalBtn: document.getElementById('close-modal-btn'),
        cancelModalBtn: document.getElementById('cancel-modal-btn'),
        modalOverlay: document.getElementById('transaction-modal'),
        txForm: document.getElementById('transaction-mutation-form'),
        configForm: document.getElementById('budget-goals-form'),
        toastContainer: document.getElementById('toast-container'),
        
        // Dynamic Variable Metrics Interfaces
        totalBalance: document.getElementById('total-balance'),
        totalIncome: document.getElementById('total-income'),
        totalExpense: document.getElementById('total-expense'),
        netSavings: document.getElementById('net-savings'),
        healthScoreVal: document.getElementById('health-score-val'),
        gaugeFill: document.getElementById('gauge-fill'),
        healthFeedback: document.getElementById('health-feedback'),
        
        // Transaction filtering controls elements
        searchInput: document.getElementById('search-input'),
        filterType: document.getElementById('filter-type'),
        filterCategory: document.getElementById('filter-category'),
        filterDate: document.getElementById('filter-date'),
        masterTableBody: document.getElementById('master-table-body'),
        recentTxList: document.getElementById('recent-transaction-list'),
        
        // Budget Performance outputs references
        inputMonthlyBudget: document.getElementById('input-monthly-budget'),
        inputSavingsGoal: document.getElementById('input-savings-goal'),
        lblBudgetPct: document.getElementById('lbl-budget-pct'),
        lblSavingsPct: document.getElementById('lbl-savings-pct'),
        progressBarBudget: document.getElementById('progress-bar-budget'),
        progressBarSavings: document.getElementById('progress-bar-savings'),
        budgetWarningMsg: document.getElementById('budget-warning-msg'),
        savingsSuccessMsg: document.getElementById('savings-success-msg'),
        dashBudgetStatus: document.getElementById('dashboard-budget-status'),
        linkToTx: document.getElementById('link-to-tx'),
        modalTitleContext: document.getElementById('modal-title-context'),
        editTxId: document.getElementById('edit-tx-id')
    };

    /* --- Application Initialization Block --- */
    function init() {
        setupCurrentDate();
        loadLocalStorageData();
        applyTheme(appState.config.theme);
        registerEventHandlers();
        renderAllViews();
        hidePreloader();
    }

    function setupCurrentDate() {
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        elements.currentDate.textContent = new Date().toLocaleDateString('en-US', options);
    }

    function hidePreloader() {
        if (elements.preloader) {
            elements.preloader.style.opacity = '0';
            setTimeout(() => elements.preloader.style.display = 'none', 500);
        }
    }

    /* --- Storage & Memory Persistence Layer Management --- */
    function loadLocalStorageData() {
        const savedTransactions = localStorage.getItem('fb_transactions');
        const savedConfig = localStorage.getItem('fb_config');

        if (savedTransactions) {
            appState.transactions = JSON.parse(savedTransactions);
        } else {
            // Seed sample analytical telemetry for demonstration out-of-the-box
            appState.transactions = [
                { id: 'tx-1', description: 'Tech Salary Pay', amount: 5000, type: 'income', category: 'Salary', method: 'Bank Transfer', date: '2026-06-01' },
                { id: 'tx-2', description: 'Luxury Apartment Rent', amount: 1500, type: 'expense', category: 'Rent', method: 'Bank Transfer', date: '2026-06-02' },
                { id: 'tx-3', description: 'Organic Grocery Stores', amount: 240.50, type: 'expense', category: 'Food', method: 'Debit Card', date: '2026-06-15' },
                { id: 'tx-4', description: 'UI Design Freelancing', amount: 1200, type: 'income', category: 'Freelance', method: 'Cash', date: '2026-06-20' },
                { id: 'tx-5', description: 'Premium Cineplex Night', amount: 85.00, type: 'expense', category: 'Entertainment', method: 'Credit Card', date: '2026-06-28' }
            ];
            saveTransactionsToStorage();
        }

        if (savedConfig) {
            appState.config = JSON.parse(savedConfig);
        } else {
            saveConfigToStorage();
        }

        // Synchronize UI settings input parameters components natively
        elements.inputMonthlyBudget.value = appState.config.monthlyBudget;
        elements.inputSavingsGoal.value = appState.config.savingsGoal;
    }

    function saveTransactionsToStorage() {
        localStorage.setItem('fb_transactions', JSON.stringify(appState.transactions));
    }

    function saveConfigToStorage() {
        localStorage.setItem('fb_config', JSON.stringify(appState.config));
    }

    /* --- UI Rendering Pipeline Engine --- */
    function renderAllViews() {
        calculateFinancialMetrics();
        renderLedgerTable();
        renderRecentTransactionsList();
        renderBudgetsAndGoalsMetrics();
        rebuildAnalyticalCharts();
    }

    function calculateFinancialMetrics() {
        let totalIncome = 0;
        let totalExpense = 0;

        appState.transactions.forEach(tx => {
            const amt = parseFloat(tx.amount);
            if (tx.type === 'income') totalIncome += amt;
            else if (tx.type === 'expense') totalExpense += amt;
        });

        const totalBalance = totalIncome - totalExpense;
        const netSavings = totalIncome > 0 ? (((totalIncome - totalExpense) / totalIncome) * 100) : 0;

        // Render calculated strings directly onto dashboard interface layers
        elements.totalBalance.textContent = formatCurrency(totalBalance);
        elements.totalIncome.textContent = formatCurrency(totalIncome);
        elements.totalExpense.textContent = formatCurrency(totalExpense);
        elements.netSavings.textContent = formatCurrency(totalIncome - totalExpense);

        // Conditional structural visual accent balancing flags for overall positive/negative states
        elements.totalBalance.style.color = totalBalance >= 0 ? 'var(--text-main)' : 'var(--color-expense)';

        computeFinancialHealthScore(totalIncome, totalExpense, totalBalance);
    }

    function computeFinancialHealthScore(income, expense, balance) {
        if (appState.transactions.length === 0) {
            elements.healthScoreVal.textContent = '0';
            elements.gaugeFill.style.transform = 'rotate(0turn)';
            elements.healthFeedback.textContent = 'Awaiting execution of telemetry histories data vectors.';
            return;
        }

        let score = 50; // Neutral baseline starting anchor node point

        if (income > 0) {
            const expenseRatio = expense / income;
            if (expenseRatio <= 0.3) score += 40;
            else if (expenseRatio <= 0.5) score += 25;
            else if (expenseRatio <= 0.7) score += 10;
            else if (expenseRatio > 1.0) score -= 30;
        } else {
            score -= 20;
        }

        if (balance > appState.config.monthlyBudget) score += 10;
        
        // Force bounds constraints clamp limits safety controls matrix checks
        score = Math.max(0, Math.min(100, score));

        elements.healthScoreVal.textContent = score;
        // Transform absolute score directly into radial angular units for structural gauge rotation
        const turnRatio = score / 100 * 0.5; // Scale across half map footprint 180deg semicircle paths
        elements.gaugeFill.style.transform = `rotate(${turnRatio}turn)`;

        // Setup textual contextual commentary loops response mappings feedback alerts
        if (score >= 80) {
            elements.healthFeedback.textContent = 'Excellent. Asset preservation and fiscal management are top-tier.';
        } else if (score >= 50) {
            elements.healthFeedback.textContent = 'Stable condition. Consider optimization of secondary non-essential expense groups.';
        } else {
            elements.healthFeedback.textContent = 'High Exposure Warning. Liquidity usage velocity is outstripping incoming baselines.';
        }
    }

    function renderLedgerTable() {
        const searchVal = elements.searchInput.value.toLowerCase();
        const typeFilter = elements.filterType.value;
        const catFilter = elements.filterCategory.value;
        const dateFilter = elements.filterDate.value;

        elements.masterTableBody.innerHTML = '';

        const filtered = appState.transactions.filter(tx => {
            const matchSearch = tx.description.toLowerCase().includes(searchVal);
            const matchType = typeFilter === 'all' || tx.type === typeFilter;
            const matchCat = catFilter === 'all' || tx.category === catFilter;
            const matchDate = !dateFilter || tx.date === dateFilter;
            return matchSearch && matchType && matchCat && matchDate;
        });

        if (filtered.length === 0) {
            elements.masterTableBody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted);">No records found matching criterion parameters.</td></tr>`;
            return;
        }

        // Dynamic element node building logic loop arrays sequence mapping injections
        filtered.sort((a,b) => new Date(b.date) - new Date(a.date)).forEach(tx => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${formatDateString(tx.date)}</td>
                <td style="font-weight: 500;">${escapeHTML(tx.description)}</td>
                <td><span style="opacity: 0.85;">${tx.category}</span></td>
                <td><small style="color: var(--text-muted);">${tx.method}</small></td>
                <td><span class="status-badge ${tx.type === 'income' ? 'inc-badge' : 'exp-badge'}">${tx.type}</span></td>
                <td style="font-weight: 600;" class="${tx.type === 'income' ? 'inc-amt' : 'exp-amt'}">
                    ${tx.type === 'income' ? '+' : '-'}${formatCurrency(tx.amount)}
                </td>
                <td>
                    <div class="table-actions-cell">
                        <button class="action-btn btn-edit-action" data-id="${tx.id}" title="Modify Entry"><i class="fa-solid fa-pen-to-square"></i></button>
                        <button class="action-btn btn-delete-action" data-id="${tx.id}" title="Purge Record"><i class="fa-solid fa-trash-can"></i></button>
                    </div>
                </td>
            `;
            elements.masterTableBody.appendChild(row);
        });

        attachTableActionListeners();
    }

    function renderRecentTransactionsList() {
        elements.recentTxList.innerHTML = '';
        const sortedRecent = [...appState.transactions]
            .sort((a,b) => new Date(b.date) - new Date(a.date))
            .slice(0, 4);

        if (sortedRecent.length === 0) {
            elements.recentTxList.innerHTML = `<li style="text-align: center; padding: 20px; color: var(--text-muted); font-size: 0.9rem;">No micro transaction assets data logs located.</li>`;
            return;
        }

        sortedRecent.forEach(tx => {
            const li = document.createElement('li');
            li.className = `tx-list-item ${tx.type === 'income' ? 'income-border' : 'expense-border'}`;
            li.innerHTML = `
                <div class="tx-meta-info">
                    <h4>${escapeHTML(tx.description)}</h4>
                    <span>${formatDateString(tx.date)} &bull; ${tx.category}</span>
                </div>
                <div class="tx-value-repr ${tx.type === 'income' ? 'inc-amt' : 'exp-amt'}">
                    ${tx.type === 'income' ? '+' : '-'}${formatCurrency(tx.amount)}
                </div>
            `;
            elements.recentTxList.appendChild(li);
        });
    }

    function renderBudgetsAndGoalsMetrics() {
        let totalIncome = 0;
        let totalExpense = 0;

        appState.transactions.forEach(tx => {
            const amt = parseFloat(tx.amount);
            if (tx.type === 'income') totalIncome += amt;
            else if (tx.type === 'expense') totalExpense += amt;
        });

        const currentNetSavings = totalIncome - totalExpense;

        // Calculations computations targets matching formulas matrices loops
        const budgetLimit = appState.config.monthlyBudget;
        const budgetPct = budgetLimit > 0 ? Math.min(100, (totalExpense / budgetLimit) * 100) : 0;
        
        const savingsTarget = appState.config.savingsGoal;
        const savingsPct = savingsTarget > 0 ? Math.max(0, Math.min(100, (currentNetSavings / savingsTarget) * 100)) : 0;

        // Apply progress details configurations interface update parameters outputs elements lines
        elements.lblBudgetPct.textContent = `${budgetPct.toFixed(1)}%`;
        elements.progressBarBudget.style.width = `${budgetPct}%`;
        
        if (budgetPct >= 100) {
            elements.progressBarBudget.className = "progress-bar-fill progress-danger";
            elements.budgetWarningMsg.classList.remove('hidden-element');
        } else if (budgetPct >= 80) {
            elements.progressBarBudget.className = "progress-bar-fill progress-warning";
            elements.budgetWarningMsg.classList.add('hidden-element');
        } else {
            elements.progressBarBudget.className = "progress-bar-fill progress-normal";
            elements.budgetWarningMsg.classList.add('hidden-element');
        }

        elements.lblSavingsPct.textContent = `${savingsPct.toFixed(1)}%`;
        elements.progressBarSavings.style.width = `${savingsPct}%`;
        if (savingsPct >= 100) {
            elements.savingsSuccessMsg.classList.remove('hidden-element');
        } else {
            elements.savingsSuccessMsg.classList.add('hidden-element');
        }

        // Clone tracking blocks arrays content directly into internal macro dashboards displays widgets interfaces mirrors
        elements.dashBudgetStatus.innerHTML = `
            <div class="progress-block">
                <div class="progress-lbl-container">
                    <span>Monthly Expenses Utilization Limit</span>
                    <span>${budgetPct.toFixed(0)}%</span>
                </div>
                <div class="progress-bar-container">
                    <div class="progress-bar-fill ${budgetPct >= 100 ? 'progress-danger' : budgetPct >= 80 ? 'progress-warning' : 'progress-normal'}" style="width: ${budgetPct}%"></div>
                </div>
            </div>
            <div class="progress-block">
                <div class="progress-lbl-container">
                    <span>Milestone Goal Allocation Realized</span>
                    <span>${savingsPct.toFixed(0)}%</span>
                </div>
                <div class="progress-bar-container">
                    <div class="progress-bar-fill progress-success" style="width: ${savingsPct}%"></div>
                </div>
            </div>
        `;
    }

    /* --- ChartJS Graphics Vector Recalculations Engines Interfaces --- */
    function rebuildAnalyticalCharts() {
        const ctxLine = document.getElementById('lineChart');
        const ctxPie = document.getElementById('pieChart');
        const ctxBar = document.getElementById('barChart');

        if (!ctxLine || !ctxPie || !ctxBar) return;

        // Process data sets aggregates groups transformations patterns maps
        const dateMap = {};
        const categoryMap = {};
        let incomeTotal = 0;
        let expenseTotal = 0;

        // Initialize historical matrix loops tracks operations variables lines sequences arrays maps definitions
        const baseSortedTx = [...appState.transactions].sort((a,b) => new Date(a.date) - new Date(a.date));

        baseSortedTx.forEach(tx => {
            const amt = parseFloat(tx.amount);
            // Time aggregation arrays processing maps tracks transformations components maps keys
            if (!dateMap[tx.date]) dateMap[tx.date] = { inc: 0, exp: 0 };
            if (tx.type === 'income') {
                dateMap[tx.date].inc += amt;
                incomeTotal += amt;
            } else {
                dateMap[tx.date].exp += amt;
                expenseTotal += amt;
                // Category split maps values components metrics operations
                categoryMap[tx.category] = (categoryMap[tx.category] || 0) + amt;
            }
        });

        const lineLabels = Object.keys(dateMap);
        let dynamicCumBalance = 0;
        const lineBalanceData = lineLabels.map(date => {
            dynamicCumBalance += (dateMap[date].inc - dateMap[date].exp);
            return dynamicCumBalance;
        });

        // 1. Line Chart Restoration Context Logic Rebuild Frames Elements Structures
        if (lineChartRef) lineChartRef.destroy();
        lineChartRef = new Chart(ctxLine, {
            type: 'line',
            data: {
                labels: lineLabels.map(d => formatDateString(d)),
                datasets: [{
                    label: 'Liquidity Net Balance Curve ($)',
                    data: lineBalanceData,
                    borderColor: '#6366f1',
                    backgroundColor: 'rgba(99, 102, 241, 0.08)',
                    fill: true,
                    tension: 0.35,
                    borderWidth: 3,
                    pointRadius: 4,
                    pointBackgroundColor: '#6366f1'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    x: { grid: { display: false }, ticks: { color: 'rgba(148,163,184,0.7)' } },
                    y: { grid: { color: 'rgba(148,163,184,0.1)' }, ticks: { color: 'rgba(148,163,184,0.7)' } }
                }
            }
        });

        // 2. Pie Expense Distribution Breakdown Graph Restoration Structural Logic Block Definitions Maps
        const pieLabels = Object.keys(categoryMap);
        const pieData = Object.values(categoryMap);

        if (pieChartRef) pieChartRef.destroy();
        pieChartRef = new Chart(ctxPie, {
            type: 'doughnut',
            data: {
                labels: pieLabels,
                datasets: [{
                    data: pieData,
                    backgroundColor: ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#06b6d4', '#64748b'],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'right', labels: { color: 'rgba(148,163,184,0.9)', font: { family: 'Poppins', size: 11 } } }
                }
            }
        });

        // 3. Bar Absolute Comparisons Graph Vectors Rebuild Logic Layouts Mapping Frame Configurations Elements
        if (barChartRef) barChartRef.destroy();
        barChartRef = new Chart(ctxBar, {
            type: 'bar',
            data: {
                labels: ['Inflows (Income)', 'Outflows (Expenses)'],
                datasets: [{
                    data: [incomeTotal, expenseTotal],
                    backgroundColor: ['rgba(16, 185, 129, 0.85)', 'rgba(239, 68, 68, 0.85)'],
                    borderRadius: 8,
                    barThickness: 40
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    x: { grid: { display: false }, ticks: { color: 'rgba(148,163,184,0.7)' } },
                    y: { grid: { color: 'rgba(148,163,184,0.1)' }, ticks: { color: 'rgba(148,163,184,0.7)' } }
                }
            }
        });
    }

    /* --- Event Handlers Matrix Registration Routing Infrastructure --- */
    function registerEventHandlers() {
        // Tab switching navigation listeners loop components arrays processing routes
        elements.navItems.forEach(btn => {
            btn.addEventListener('click', () => {
                elements.navItems.forEach(i => i.classList.remove('active'));
                elements.tabContents.forEach(tc => tc.classList.remove('active-tab'));
                
                btn.classList.add('active');
                const targetSection = btn.getAttribute('data-target');
                document.getElementById(targetSection).classList.add('active-tab');
                
                // Redraw graphics dimensions layout engine calls fixes for sizing anomalies hidden views charts
                if (targetSection === 'dashboard-section') rebuildAnalyticalCharts();
            });
        });

        // Dashboard inline shortcut redirection routing node links hook triggers mappings handlers execution elements
        if (elements.linkToTx) {
            elements.linkToTx.addEventListener('click', () => {
                const txTabBtn = Array.from(elements.navItems).find(i => i.getAttribute('data-target') === 'transactions-section');
                if (txTabBtn) txTabBtn.click();
            });
        }

        // Theme management control interface toggle triggers actions routines listeners mapping rules
        elements.themeToggle.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const targetTheme = currentTheme === 'dark' ? 'light' : 'dark';
            applyTheme(targetTheme);
            appState.config.theme = targetTheme;
            saveConfigToStorage();
        });

        // Modal triggers state manipulation rules visibility controllers functions layers maps configurations
        elements.openModalBtn.addEventListener('click', () => launchTransactionModal());
        elements.closeModalBtn.addEventListener('click', () => dismissTransactionModal());
        elements.cancelModalBtn.addEventListener('click', () => dismissTransactionModal());
        
        // Form operations triggers bindings events execution pipelines
        elements.txForm.addEventListener('submit', handleTransactionFormSubmit);
        elements.configForm.addEventListener('submit', handleConfigFormSubmit);

        // Instant ledger modification filters query processing inputs listeners
        elements.searchInput.addEventListener('input', renderLedgerTable);
        elements.filterType.addEventListener('change', renderLedgerTable);
        elements.filterCategory.addEventListener('change', renderLedgerTable);
        elements.filterDate.addEventListener('change', renderLedgerTable);

        // Data migration extraction routines actions controls buttons configurations
        elements.exportBtn.addEventListener('click', handleExportCSVDataRecordsRoutine);

        // Apply global ripple interface generation animation system hook captures execution rules overrides
        document.addEventListener('click', applyGlobalRippleButtonAnimationsHookRoutine);
    }

    /* --- Core Business Processing Transactions Logics Handlers Components Mutators --- */
    function launchTransactionModal(editId = null) {
        elements.txForm.reset();
        // Setup base current calendar date constraints default into value limits fields vectors maps entries
        elements.txDate.value = new Date().toISOString().split('T')[0];
        
        if (editId) {
            elements.modalTitleContext.textContent = "Modify Registered Telemetry Transaction Record";
            const currentMatch = appState.transactions.find(t => t.id === editId);
            if (currentMatch) {
                elements.editTxId.value = currentMatch.id;
                elements.txDescription.value = currentMatch.description;
                elements.txAmount.value = currentMatch.amount;
                elements.txType.value = currentMatch.type;
                elements.txCategory.value = currentMatch.category;
                elements.txMethod.value = currentMatch.method;
                elements.txDate.value = currentMatch.date;
            }
        } else {
            elements.modalTitleContext.textContent = "Log Asset Movement Data Metrics Matrix Point";
            elements.editTxId.value = "";
        }
        elements.modalOverlay.classList.add('active-modal');
    }

    function dismissTransactionModal() {
        elements.modalOverlay.classList.remove('active-modal');
        elements.txForm.reset();
    }

    function handleTransactionFormSubmit(e) {
        e.preventDefault();
        
        const targetId = elements.editTxId.value;
        const txPayload = {
            id: targetId || 'tx-' + Date.now(),
            description: elements.txDescription.value.trim(),
            amount: parseFloat(elements.txAmount.value),
            type: elements.txType.value,
            category: elements.txCategory.value,
            method: elements.txMethod.value,
            date: elements.txDate.value
        };

        if (targetId) {
            // Processing updates mutations directly on state vectors arrays sequences lists positions mappings
            const matchIndex = appState.transactions.findIndex(t => t.id === targetId);
            if (matchIndex !== -1) appState.transactions[matchIndex] = txPayload;
            showNotificationToast('Transaction allocation matrix records updated successfully.', 'success');
        } else {
            appState.transactions.push(txPayload);
            showNotificationToast('Transaction allocation entry logged into local system storage matrix.', 'success');
        }

        saveTransactionsToStorage();
        renderAllViews();
        dismissTransactionModal();
    }

    function attachTableActionListeners() {
        document.querySelectorAll('.btn-edit-action').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const targetId = btn.getAttribute('data-id');
                launchTransactionModal(targetId);
            });
        });

        document.querySelectorAll('.btn-delete-action').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const targetId = btn.getAttribute('data-id');
                if(confirm("Confirm extreme destructive operation: Purge target allocation transaction record permanently from device local secure caches vectors maps blocks?")) {
                    appState.transactions = appState.transactions.filter(t => t.id !== targetId);
                    saveTransactionsToStorage();
                    renderAllViews();
                    showNotificationToast('Record purged from machine local ledger indexing files arrays loops maps indices blocks successfully.', 'warning');
                }
            });
        });
    }

    function handleConfigFormSubmit(e) {
        e.preventDefault();
        appState.config.monthlyBudget = parseFloat(elements.inputMonthlyBudget.value);
        appState.config.savingsGoal = parseFloat(elements.inputSavingsGoal.value);
        
        saveConfigToStorage();
        renderAllViews();
        showNotificationToast('Strategic constraints limitations settings parameters committed locally.', 'success');
    }

    /* --- File Export Utilities Engine Management System Functions Matrix Routines --- */
    function handleExportCSVDataRecordsRoutine() {
        if(appState.transactions.length === 0) {
            showNotificationToast('Extraction fault error exception alerts: Transaction datasets arrays empty files sets traces found.', 'error');
            return;
        }

        // Structural formatting data matrices rows definitions array building maps
        let csvLinesHeaderBlockRowsContent = 'ID,Date,Description,Category,Instrument Method,Type Vector,Amount Value Metric ($)\r\n';
        
        appState.transactions.forEach(t => {
            const escapeDesc = t.description.replace(/"/g, '""');
            csvLinesHeaderBlockRowsContent += `"${t.id}","${t.date}","${escapeDesc}","${t.category}","${t.method}","${t.type}",${t.amount}\r\n`;
        });

        const externalDataBlobObjFileReferenceInstance = new Blob([csvLinesHeaderBlockRowsContent], { type: 'text/csv;charset=utf-8;' });
        const userDownloadVirtualNodeAnchorLinkElementContainer = document.createElement('a');
        const processingVirtualMemoryMapObjectURLPath = URL.createObjectURL(externalDataBlobObjFileReferenceInstance);
        
        userDownloadVirtualNodeAnchorLinkElementContainer.setAttribute('href', processingVirtualMemoryMapObjectURLPath);
        userDownloadVirtualNodeAnchorLinkElementContainer.setAttribute('download', `FinanceBuddy_LedgerExtract_${new Date().toISOString().split('T')[0]}.csv`);
        userDownloadVirtualNodeAnchorLinkElementContainer.style.visibility = 'hidden';
        
        document.body.appendChild(userDownloadVirtualNodeAnchorLinkElementContainer);
        userDownloadVirtualNodeAnchorLinkElementContainer.click();
        document.body.removeChild(userDownloadVirtualNodeAnchorLinkElementContainer);
        
        showNotificationToast('Financial ledger matrix data sets processed and extracted directly via local CSV format loops files frames compilation systems.', 'success');
    }

    /* --- Universal Global UI System Components Helper Mechanics Utilities Blocks --- */
    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        if (theme === 'light') {
            elements.themeToggle.innerHTML = `<i class="fa-solid fa-moon"></i> <span>Dark Mode</span>`;
        } else {
            elements.themeToggle.innerHTML = `<i class="fa-solid fa-sun"></i> <span>Light Mode</span>`;
        }
    }

    function showNotificationToast(msgText, contextTypeClassTypeMappingFlagKey = 'success') {
        const toastElementFrameContainer = document.createElement('div');
        toastElementFrameContainer.className = `toast-notification toast-${contextTypeClassTypeMappingFlagKey}`;
        
        let iconMarkup = '<i class="fa-solid fa-circle-check"></i>';
        if (contextTypeClassTypeMappingFlagKey === 'error') iconMarkup = '<i class="fa-solid fa-circle-exclamation"></i>';
        if (contextTypeClassTypeMappingFlagKey === 'warning') iconMarkup = '<i class="fa-solid fa-triangle-exclamation"></i>';
        
        toastElementFrameContainer.innerHTML = `${iconMarkup} <span>${msgText}</span>`;
        elements.toastContainer.appendChild(toastElementFrameContainer);

        // Garbage collection memory management handler sweeps for dynamic temporary notifications
        setTimeout(() => {
            if (toastElementFrameContainer && toastElementFrameContainer.parentNode) {
                elements.toastContainer.removeChild(toastElementFrameContainer);
            }
        }, 3000);
    }

    function applyGlobalRippleButtonAnimationsHookRoutine(e) {
        const targetedButtonElementNodeReference = e.target.closest('.ripple-btn, .nav-item');
        if (!targetedButtonElementNodeReference) return;

        const dynamicInternalRippleOverlaySpanElementNode = document.createElement('span');
        dynamicInternalRippleOverlaySpanElementNode.className = 'ripple-effect';
        
        const targetedElementBoundingRectDimensionsMatrixMap = targetedButtonElementNodeReference.getBoundingClientRect();
        const absoluteCalculatedEventRelativeClickCoordinatePosX = e.clientX - targetedElementBoundingRectDimensionsMatrixMap.left;
        const absoluteCalculatedEventRelativeClickCoordinatePosY = e.clientY - targetedElementBoundingRectDimensionsMatrixMap.top;

        dynamicInternalRippleOverlaySpanElementNode.style.left = `${absoluteCalculatedEventRelativeClickCoordinatePosX}px`;
        dynamicInternalRippleOverlaySpanElementNode.style.top = `${absoluteCalculatedEventRelativeClickCoordinatePosY}px`;

        targetedButtonElementNodeReference.appendChild(dynamicInternalRippleOverlaySpanElementNode);

        setTimeout(() => dynamicInternalRippleOverlaySpanElementNode.remove(), 600);
    }

    /* --- Formatting String Utility Parsers Methods Blocks Core Helpers --- */
    function formatCurrency(numericValue) {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Math.abs(numericValue));
    }

    function formatDateString(dateInputRawString) {
        const optionConfigs = { month: 'short', day: 'numeric', year: 'numeric' };
        // Offset adjustments to eliminate time zone alignment presentation drift distortions
        const dateObjInstance = new Date(dateInputRawString + 'T00:00:00');
        return dateObjInstance.toLocaleDateString('en-US', optionConfigs);
    }

    function escapeHTML(dangerousRawUserInputStringContent) {
        return dangerousRawUserInputStringContent
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    // Initialize Execution Loop Lifecycle Trigger Core Application Layer Node
    init();
});