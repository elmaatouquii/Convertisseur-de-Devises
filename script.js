document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('converter-form');
    const amountInput = document.getElementById('amount');
    const fromCurrency = document.getElementById('from-currency');
    const toCurrency = document.getElementById('to-currency');
    const swapBtn = document.getElementById('swap-btn');
    const resultValue = document.querySelector('.result-value');
    const rateDisplay = document.getElementById('rate-display');
    const lastUpdate = document.getElementById('last-update');

    // Fallback exchange rates (relative to USD)
    const fallbackRates = {
        USD: 1,
        EUR: 0.92,
        GBP: 0.79,
        MAD: 10.05,
        JPY: 149.50,
        CAD: 1.36,
        AUD: 1.53,
        CHF: 0.88,
        CNY: 7.24,
        INR: 83.12,
        MXN: 17.15,
        BRL: 4.97,
        KRW: 1328.50,
        SGD: 1.34,
        HKD: 7.82,
        NOK: 10.62,
        SEK: 10.42,
        DKK: 6.87,
        NZD: 1.64,
        ZAR: 18.65
    };

    let currentRates = null;
    let lastFetchTime = null;

    // Fetch exchange rates from API
    async function fetchExchangeRates(baseCurrency = 'USD') {
        try {
            const response = await fetch(`https://api.frankfurter.app/latest?from=${baseCurrency}`);
            
            if (!response.ok) {
                throw new Error('API request failed');
            }
            
            const data = await response.json();
            currentRates = data.rates;
            currentRates[baseCurrency] = 1; // Add base currency to rates
            lastFetchTime = new Date();
            
            updateLastUpdateTime();
            return currentRates;
        } catch (error) {
            console.warn('Failed to fetch rates from API, using fallback rates:', error);
            currentRates = fallbackRates;
            return currentRates;
        }
    }

    // Update the last update time display
    function updateLastUpdateTime() {
        if (lastFetchTime) {
            const options = { 
                year: 'numeric', 
                month: 'short', 
                day: 'numeric', 
                hour: '2-digit', 
                minute: '2-digit' 
            };
            lastUpdate.textContent = `Dernière mise à jour: ${lastFetchTime.toLocaleDateString('fr-FR', options)}`;
        }
    }

    // Convert currency
    function convertCurrency(amount, from, to) {
        if (!currentRates) {
            return null;
        }

        // Convert from source currency to USD (base), then to target currency
        const fromRate = currentRates[from] || 1;
        const toRate = currentRates[to] || 1;
        
        // Since API returns rates relative to the base currency
        const baseAmount = amount / fromRate;
        const result = baseAmount * toRate;
        
        return result;
    }

    // Format currency value
    function formatCurrency(value, currency) {
        return new Intl.NumberFormat('fr-FR', {
            style: 'currency',
            currency: currency,
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(value);
    }

    // Get exchange rate display
    function getExchangeRateDisplay(from, to) {
        if (!currentRates) return '--';
        
        const fromRate = currentRates[from] || 1;
        const toRate = currentRates[to] || 1;
        const rate = toRate / fromRate;
        
        return `1 ${from} = ${rate.toFixed(4)} ${to}`;
    }

    // Handle form submission
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const amount = parseFloat(amountInput.value);
        const from = fromCurrency.value;
        const to = toCurrency.value;

        if (isNaN(amount) || amount < 0) {
            resultValue.textContent = 'Veuillez entrer un montant valide';
            return;
        }

        // Fetch rates if not available
        if (!currentRates) {
            await fetchExchangeRates('USD');
        }

        // Perform conversion
        const result = convertCurrency(amount, from, to);
        
        if (result !== null) {
            resultValue.textContent = formatCurrency(result, to);
            rateDisplay.textContent = getExchangeRateDisplay(from, to);
        } else {
            resultValue.textContent = 'Erreur de conversion';
        }
    });

    // Handle swap button click
    swapBtn.addEventListener('click', function() {
        const temp = fromCurrency.value;
        fromCurrency.value = toCurrency.value;
        toCurrency.value = temp;
        
        // Trigger conversion if there's an amount entered
        if (amountInput.value && amountInput.value > 0) {
            form.dispatchEvent(new Event('submit'));
        }
    });

    // Auto-convert on currency change
    fromCurrency.addEventListener('change', function() {
        if (amountInput.value && amountInput.value > 0) {
            form.dispatchEvent(new Event('submit'));
        }
    });

    toCurrency.addEventListener('change', function() {
        if (amountInput.value && amountInput.value > 0) {
            form.dispatchEvent(new Event('submit'));
        }
    });

    // Initial fetch of exchange rates
    fetchExchangeRates('USD').then(() => {
        // Perform initial conversion
        const amount = parseFloat(amountInput.value) || 1;
        const from = fromCurrency.value;
        const to = toCurrency.value;
        
        const result = convertCurrency(amount, from, to);
        if (result !== null) {
            resultValue.textContent = formatCurrency(result, to);
            rateDisplay.textContent = getExchangeRateDisplay(from, to);
        }
    });
});
