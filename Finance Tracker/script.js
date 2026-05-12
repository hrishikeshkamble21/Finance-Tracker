const app = {
    isSignUp: true,
    user: JSON.parse(localStorage.getItem('vault_user')) || null,
    transactions: JSON.parse(localStorage.getItem('vault_trans')) || [],
    chart: null,

    init() {
        if (this.user) {
            this.navigate('dashboard');
            this.updateUI();
        } else {
            this.navigate('welcome');
        }
        this.setupEventListeners();
        this.initChart();
    },

    navigate(viewId, mode = '') {
        document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
        const target = document.getElementById(`${viewId}-view`);
        target.classList.remove('hidden');
        
        if (viewId === 'auth') {
            this.isSignUp = (mode === 'signup');
            this.toggleAuthMode(this.isSignUp);
        }
    },

    toggleAuthMode(signup = !this.isSignUp) {
        this.isSignUp = signup;
        document.getElementById('name-group').style.display = this.isSignUp ? 'block' : 'none';
        document.getElementById('auth-btn').innerText = this.isSignUp ? 'Create Account' : 'Sign In';
        document.getElementById('toggle-text').innerText = this.isSignUp ? 'Already have an account?' : "Don't have an account?";
    },

    setupEventListeners() {
        document.getElementById('auth-form').onsubmit = (e) => {
            e.preventDefault();
            this.user = { name: document.getElementById('auth-name').value || 'User' };
            localStorage.setItem('vault_user', JSON.stringify(this.user));
            this.navigate('dashboard');
            this.updateUI();
        };

        document.getElementById('trans-form').onsubmit = (e) => {
            e.preventDefault();
            const amt = parseFloat(document.getElementById('t-amt').value);
            const cat = document.getElementById('t-cat').value;
            this.transactions.push({ 
                desc: document.getElementById('t-desc').value, 
                amt: cat === 'income' ? amt : -amt, 
                cat 
            });
            localStorage.setItem('vault_trans', JSON.stringify(this.transactions));
            this.updateUI();
            e.target.reset();
        };
    },

    switchTab(tab) {
        document.querySelectorAll('.tab-pane').forEach(p => p.classList.add('hidden'));
        document.getElementById(`${tab}-tab`).classList.remove('hidden');
        document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
        document.getElementById('tab-title').innerText = tab.charAt(0).toUpperCase() + tab.slice(1);
    },

    updateUI() {
        const total = this.transactions.reduce((s, t) => s + t.amt, 0);
        const expense = this.transactions.filter(t => t.amt < 0).reduce((s, t) => s + t.amt, 0);
        
        document.getElementById('total-balance').innerText = `$${total.toFixed(2)}`;
        document.getElementById('total-expense').innerText = `$${Math.abs(expense).toFixed(2)}`;
        document.getElementById('user-name').innerText = this.user?.name;
        
        const list = document.getElementById('history-list');
        list.innerHTML = this.transactions.slice().reverse().map(t => `
            <div class="glass" style="padding:15px; margin-bottom:10px; display:flex; justify-content:space-between">
                <span>${t.desc}</span> <span style="color:${t.amt > 0 ? '#10b981':'#f43f5e'}">$${t.amt}</span>
            </div>
        `).join('');
        this.updateChart();
    },

    initChart() {
        const ctx = document.getElementById('expenseChart').getContext('2d');
        this.chart = new Chart(ctx, {
            type: 'doughnut',
            data: { labels: ['Food', 'Bills', 'Income'], datasets: [{ data: [0, 0, 0], backgroundColor: ['#f43f5e', '#fbbf24', '#10b981'], borderWidth: 0 }] },
            options: { cutout: '80%', plugins: { legend: { position: 'bottom', labels: { color: '#9ca3af' } } } }
        });
    },

    updateChart() {
        if(!this.chart) return;
        const data = ['food', 'bills', 'income'].map(c => 
            this.transactions.filter(t => t.cat === c).reduce((s, t) => s + Math.abs(t.amt), 0)
        );
        this.chart.data.datasets[0].data = data;
        this.chart.update();
    },

    logout() {
        localStorage.clear();
        location.reload();
    }
};

app.init();