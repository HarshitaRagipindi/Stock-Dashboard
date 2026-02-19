// Simulated Stock Data (since real APIs require keys and have limits)
const stockDatabase = {
    'AAPL': { name: 'Apple Inc.', price: 178.45, change: 2.35, changePercent: 1.33, volume: '52.3M', marketCap: '2.8T', high: 180.20, low: 176.50 },
    'MSFT': { name: 'Microsoft Corporation', price: 378.91, change: -1.25, changePercent: -0.33, volume: '28.1M', marketCap: '2.8T', high: 382.15, low: 377.80 },
    'GOOGL': { name: 'Alphabet Inc.', price: 140.23, change: 3.45, changePercent: 2.52, volume: '31.2M', marketCap: '1.7T', high: 142.10, low: 138.90 },
    'AMZN': { name: 'Amazon.com Inc.', price: 145.67, change: -2.10, changePercent: -1.42, volume: '45.6M', marketCap: '1.5T', high: 148.20, low: 144.30 },
    'TSLA': { name: 'Tesla Inc.', price: 242.84, change: 8.92, changePercent: 3.81, volume: '98.7M', marketCap: '771B', high: 245.50, low: 238.20 },
    'META': { name: 'Meta Platforms Inc.', price: 312.45, change: 5.67, changePercent: 1.85, volume: '18.9M', marketCap: '812B', high: 315.80, low: 309.20 },
    'NVDA': { name: 'NVIDIA Corporation', price: 495.22, change: 12.34, changePercent: 2.56, volume: '42.1M', marketCap: '1.2T', high: 498.90, low: 488.50 },
    'NFLX': { name: 'Netflix Inc.', price: 445.78, change: -3.45, changePercent: -0.77, volume: '5.2M', marketCap: '192B', high: 450.20, low: 443.10 },
    'AMD': { name: 'Advanced Micro Devices', price: 118.34, change: 2.89, changePercent: 2.50, volume: '67.8M', marketCap: '191B', high: 120.10, low: 116.50 },
    'INTC': { name: 'Intel Corporation', price: 43.21, change: -0.56, changePercent: -1.28, volume: '38.4M', marketCap: '182B', high: 44.10, low: 42.90 }
};

// State
let recentStocks = JSON.parse(localStorage.getItem('recentStocks')) || [];
let watchlist = JSON.parse(localStorage.getItem('watchlist')) || [];
let currentView = 'search';

// DOM Elements
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const suggestions = document.getElementById('suggestions');
const loading = document.getElementById('loading');
const error = document.getElementById('error');
const stocksGrid = document.getElementById('stocksGrid');
const recentStocksEl = document.getElementById('recentStocks');
const watchlistBtn = document.getElementById('watchlistBtn');
const watchlistSection = document.getElementById('watchlistSection');
const watchlistGrid = document.getElementById('watchlistGrid');
const emptyWatchlist = document.getElementById('emptyWatchlist');
const marketStatus = document.getElementById('marketStatus');
const themeToggle = document.getElementById('themeToggle');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadTheme();
    updateMarketStatus();
    displayRecentStocks();
    setupEventListeners();
    
    // Load default stocks
    if (recentStocks.length > 0) {
        searchStock(recentStocks[0]);
    } else {
        loadDefaultStocks();
    }
});

// Event Listeners
function setupEventListeners() {
    searchBtn.addEventListener('click', handleSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });
    
    searchInput.addEventListener('input', showSuggestions);
    searchInput.addEventListener('blur', () => {
        setTimeout(() => suggestions.classList.remove('show'), 200);
    });
    
    watchlistBtn.addEventListener('click', toggleWatchlist);
    themeToggle.addEventListener('click', toggleTheme);
    
    // Auto-refresh prices every 5 seconds
    setInterval(refreshPrices, 5000);
}

// Handle Search
function handleSearch() {
    const symbol = searchInput.value.trim().toUpperCase();
    if (!symbol) {
        showError('Please enter a stock symbol');
        return;
    }
    searchStock(symbol);
}

// Search Stock
function searchStock(symbol) {
    hideAll();
    loading.classList.add('show');
    
    setTimeout(() => {
        const stock = stockDatabase[symbol];
        
        if (!stock) {
            loading.classList.remove('show');
            showError(`Stock symbol "${symbol}" not found. Try: AAPL, MSFT, GOOGL, TSLA`);
            return;
        }
        
        displayStock(symbol, stock);
        saveRecentStock(symbol);
        displayRecentStocks();
        loading.classList.remove('show');
        searchInput.value = '';
    }, 500);
}

// Display Stock
function displayStock(symbol, stock) {
    currentView = 'search';
    watchlistSection.classList.remove('show');
    
    const isInWatchlist = watchlist.includes(symbol);
    const changeClass = stock.change >= 0 ? 'positive' : 'negative';
    const changeIcon = stock.change >= 0 ? '▲' : '▼';
    
    stocksGrid.innerHTML = `
        <div class="stock-card">
            <div class="stock-header">
                <div>
                    <div class="stock-symbol">${symbol}</div>
                    <div class="stock-name">${stock.name}</div>
                </div>
                <button class="btn-add-watchlist" onclick="toggleWatchlistStock('${symbol}')">
                    ${isInWatchlist ? '⭐' : '☆'}
                </button>
            </div>
            
            <div class="stock-price">$${stock.price.toFixed(2)}</div>
            
            <div class="stock-change ${changeClass}">
                <span>${changeIcon} $${Math.abs(stock.change).toFixed(2)}</span>
                <span>(${stock.changePercent >= 0 ? '+' : ''}${stock.changePercent.toFixed(2)}%)</span>
            </div>
            
            <div class="stock-details">
                <div class="detail-item">
                    <span class="detail-label">Volume</span>
                    <span class="detail-value">${stock.volume}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Market Cap</span>
                    <span class="detail-value">${stock.marketCap}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Day High</span>
                    <span class="detail-value">$${stock.high.toFixed(2)}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">Day Low</span>
                    <span class="detail-value">$${stock.low.toFixed(2)}</span>
                </div>
            </div>
        </div>
    `;
}

// Load Default Stocks
function loadDefaultStocks() {
    const defaultSymbols = ['AAPL', 'MSFT', 'GOOGL', 'TSLA'];
    stocksGrid.innerHTML = defaultSymbols.map(symbol => {
        const stock = stockDatabase[symbol];
        const isInWatchlist = watchlist.includes(symbol);
        const changeClass = stock.change >= 0 ? 'positive' : 'negative';
        const changeIcon = stock.change >= 0 ? '▲' : '▼';
        
        return `
            <div class="stock-card">
                <div class="stock-header">
                    <div>
                        <div class="stock-symbol">${symbol}</div>
                        <div class="stock-name">${stock.name}</div>
                    </div>
                    <button class="btn-add-watchlist" onclick="toggleWatchlistStock('${symbol}')">
                        ${isInWatchlist ? '⭐' : '☆'}
                    </button>
                </div>
                
                <div class="stock-price">$${stock.price.toFixed(2)}</div>
                
                <div class="stock-change ${changeClass}">
                    <span>${changeIcon} $${Math.abs(stock.change).toFixed(2)}</span>
                    <span>(${stock.changePercent >= 0 ? '+' : ''}${stock.changePercent.toFixed(2)}%)</span>
                </div>
                
                <div class="stock-details">
                    <div class="detail-item">
                        <span class="detail-label">Volume</span>
                        <span class="detail-value">${stock.volume}</span>
                    </div>
                    <div class="detail-item">
                        <span class="detail-label">Market Cap</span>
                        <span class="detail-value">${stock.marketCap}</span>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// Show Suggestions
function showSuggestions() {
    const query = searchInput.value.trim().toUpperCase();
    
    if (query.length === 0) {
        suggestions.classList.remove('show');
        return;
    }
    
    const matches = Object.keys(stockDatabase).filter(symbol => 
        symbol.includes(query) || stockDatabase[symbol].name.toUpperCase().includes(query)
    );
    
    if (matches.length === 0) {
        suggestions.classList.remove('show');
        return;
    }
    
    suggestions.innerHTML = matches.slice(0, 5).map(symbol => `
        <div class="suggestion-item" onclick="selectSuggestion('${symbol}')">
            <strong>${symbol}</strong> - ${stockDatabase[symbol].name}
        </div>
    `).join('');
    
    suggestions.classList.add('show');
}

function selectSuggestion(symbol) {
    searchInput.value = symbol;
    suggestions.classList.remove('show');
    searchStock(symbol);
}

// Watchlist Functions
function toggleWatchlistStock(symbol) {
    if (watchlist.includes(symbol)) {
        watchlist = watchlist.filter(s => s !== symbol);
    } else {
        watchlist.push(symbol);
    }
    
    localStorage.setItem('watchlist', JSON.stringify(watchlist));
    
    if (currentView === 'search') {
        searchStock(symbol);
    } else {
        displayWatchlist();
    }
}

function toggleWatchlist() {
    currentView = currentView === 'search' ? 'watchlist' : 'search';
    
    if (currentView === 'watchlist') {
        displayWatchlist();
    } else {
        watchlistSection.classList.remove('show');
        loadDefaultStocks();
    }
}

function displayWatchlist() {
    stocksGrid.innerHTML = '';
    watchlistSection.classList.add('show');
    
    if (watchlist.length === 0) {
        watchlistGrid.innerHTML = '';
        emptyWatchlist.classList.add('show');
        return;
    }
    
    emptyWatchlist.classList.remove('show');
    
    watchlistGrid.innerHTML = watchlist.map(symbol => {
        const stock = stockDatabase[symbol];
        const changeClass = stock.change >= 0 ? 'positive' : 'negative';
        const changeIcon = stock.change >= 0 ? '▲' : '▼';
        
        return `
            <div class="stock-card">
                <div class="stock-header">
                    <div>
                        <div class="stock-symbol">${symbol}</div>
                        <div class="stock-name">${stock.name}</div>
                    </div>
                    <button class="btn-add-watchlist" onclick="toggleWatchlistStock('${symbol}')">⭐</button>
                </div>
                
                <div class="stock-price">$${stock.price.toFixed(2)}</div>
                
                <div class="stock-change ${changeClass}">
                    <span>${changeIcon} $${Math.abs(stock.change).toFixed(2)}</span>
                    <span>(${stock.changePercent >= 0 ? '+' : ''}${stock.changePercent.toFixed(2)}%)</span>
                </div>
            </div>
        `;
    }).join('');
}

// Recent Stocks
function saveRecentStock(symbol) {
    recentStocks = recentStocks.filter(s => s !== symbol);
    recentStocks.unshift(symbol);
    recentStocks = recentStocks.slice(0, 5);
    localStorage.setItem('recentStocks', JSON.stringify(recentStocks));
}

function displayRecentStocks() {
    if (recentStocks.length === 0) {
        recentStocksEl.innerHTML = '';
        return;
    }
    
    recentStocksEl.innerHTML = recentStocks.map(symbol => 
        `<span class="recent-tag" onclick="searchStock('${symbol}')">${symbol}</span>`
    ).join('');
}

// Refresh Prices (simulate real-time updates)
function refreshPrices() {
    Object.keys(stockDatabase).forEach(symbol => {
        const stock = stockDatabase[symbol];
        const randomChange = (Math.random() - 0.5) * 2;
        stock.price += randomChange;
        stock.change += randomChange * 0.5;
        stock.changePercent = (stock.change / (stock.price - stock.change)) * 100;
    });
    
    if (currentView === 'search' && stocksGrid.innerHTML) {
        loadDefaultStocks();
    } else if (currentView === 'watchlist') {
        displayWatchlist();
    }
}

// Market Status
function updateMarketStatus() {
    const now = new Date();
    const hour = now.getHours();
    const isOpen = hour >= 9 && hour < 16;
    
    marketStatus.querySelector('.status-text').textContent = 
        `Market Status: ${isOpen ? 'Open' : 'Closed'}`;
    marketStatus.querySelector('.status-indicator').style.background = 
        isOpen ? 'var(--success)' : 'var(--danger)';
}

// Theme Toggle
function toggleTheme() {
    document.body.classList.toggle('light-mode');
    const isLight = document.body.classList.contains('light-mode');
    themeToggle.textContent = isLight ? '🌙' : '☀️';
    localStorage.setItem('stockTheme', isLight ? 'light' : 'dark');
}

function loadTheme() {
    const theme = localStorage.getItem('stockTheme');
    if (theme === 'light') {
        document.body.classList.add('light-mode');
        themeToggle.textContent = '🌙';
    }
}

// Utility Functions
function hideAll() {
    loading.classList.remove('show');
    error.classList.remove('show');
}

function showError(message) {
    hideAll();
    error.textContent = message;
    error.classList.add('show');
}
