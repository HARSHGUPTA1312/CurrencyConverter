import React, { useState, useEffect } from 'react';
import { ArrowRightLeft, TrendingUp, RefreshCw, DollarSign } from 'lucide-react';
import styles from './CurrencyConverter.module.css';

const CurrencyConverter = () => {
  const [fromCurrency, setFromCurrency] = useState('USD');
  const [toCurrency, setToCurrency] = useState('EUR');
  const [amount, setAmount] = useState('1');
  const [exchangeRate, setExchangeRate] = useState(null);
  const [convertedAmount, setConvertedAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState('');

  const currencies = [
    { code: 'USD', name: 'US Dollar', flag: '🇺🇸' },
    { code: 'EUR', name: 'Euro', flag: '🇪🇺' },
    { code: 'GBP', name: 'British Pound', flag: '🇬🇧' },
    { code: 'JPY', name: 'Japanese Yen', flag: '🇯🇵' },
    { code: 'AUD', name: 'Australian Dollar', flag: '🇦🇺' },
    { code: 'CAD', name: 'Canadian Dollar', flag: '🇨🇦' },
    { code: 'CHF', name: 'Swiss Franc', flag: '🇨🇭' },
    { code: 'CNY', name: 'Chinese Yuan', flag: '🇨🇳' },
    { code: 'INR', name: 'Indian Rupee', flag: '🇮🇳' },
    { code: 'KRW', name: 'South Korean Won', flag: '🇰🇷' },
    { code: 'SGD', name: 'Singapore Dollar', flag: '🇸🇬' },
    { code: 'NZD', name: 'New Zealand Dollar', flag: '🇳🇿' },
    { code: 'MXN', name: 'Mexican Peso', flag: '🇲🇽' },
    { code: 'BRL', name: 'Brazilian Real', flag: '🇧🇷' },
    { code: 'RUB', name: 'Russian Ruble', flag: '🇷🇺' }
  ];

  // Fetch exchange rate from API
  const fetchExchangeRate = async () => {
    if (fromCurrency === toCurrency) {
      setExchangeRate(1);
      setConvertedAmount(amount);
      setError('');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`https://api.exchangerate.host/convert?from=${fromCurrency}&to=${toCurrency}&amount=1`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log('API Response:', data);
      
      if (data.success === false || !data.result) {
        throw new Error('Invalid API response');
      }

      const rate = data.result;
      
      console.log(`Exchange rate: 1 ${fromCurrency} = ${rate} ${toCurrency}`);
      setExchangeRate(rate);
      
      if (amount && !isNaN(parseFloat(amount))) {
        setConvertedAmount((parseFloat(amount) * rate).toFixed(2));
      }
      
      setLastUpdated(new Date().toLocaleTimeString());
    } catch (err) {
      console.error('Primary API failed:', err);
      
      try {
        const fallbackResponse = await fetch(`https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/${fromCurrency.toLowerCase()}.json`);
        
        if (!fallbackResponse.ok) {
          throw new Error('Fallback API also failed');
        }
        
        const fallbackData = await fallbackResponse.json();
        console.log('Fallback API Response:', fallbackData);
        
        const rates = fallbackData[fromCurrency.toLowerCase()];
        const rate = rates[toCurrency.toLowerCase()];
        
        if (!rate) {
          throw new Error(`Rate for ${toCurrency} not found`);
        }
        
        console.log(`Fallback exchange rate: 1 ${fromCurrency} = ${rate} ${toCurrency}`);
        setExchangeRate(rate);
        
        if (amount && !isNaN(parseFloat(amount))) {
          setConvertedAmount((parseFloat(amount) * rate).toFixed(2));
        }
        
        setLastUpdated(new Date().toLocaleTimeString());
        
      } catch (fallbackErr) {
        console.error('All APIs failed:', fallbackErr);
        setError(`Unable to get exchange rate for ${fromCurrency} to ${toCurrency}. APIs may be temporarily unavailable.`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAmountChange = (e) => {
    const value = e.target.value;
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      setAmount(value);
      if (value && exchangeRate) {
        setConvertedAmount((parseFloat(value) * exchangeRate).toFixed(2));
      }
    }
  };

  const swapCurrencies = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
    if (exchangeRate) {
      const newRate = 1 / exchangeRate;
      setExchangeRate(newRate);
      setConvertedAmount((parseFloat(amount) * newRate).toFixed(2));
    }
  };

  useEffect(() => {
    fetchExchangeRate();
  }, [fromCurrency, toCurrency]);

  useEffect(() => {
    if (amount && exchangeRate && amount !== '') {
      const numAmount = parseFloat(amount);
      if (!isNaN(numAmount)) {
        setConvertedAmount((numAmount * exchangeRate).toFixed(2));
      }
    } else if (!amount || amount === '') {
      setConvertedAmount('');
    }
  }, [amount, exchangeRate]);

  // const testConversion = () => {
  //   console.log('Testing conversion:', { fromCurrency, toCurrency, amount, exchangeRate });
  // };

  return (
    <div className={styles.container}>
      <div className={styles.wrapper}>
        <div className={styles.header}>
          <div className={styles.headerIcon}>
            <DollarSign />
          </div>
          <h1 className={styles.title}>Currency Converter</h1>
          <p className={styles.subtitle}>Get real-time exchange rates for currencies worldwide</p>
        </div>

        <div className={styles.converterCard}>
          <div className={styles.formGroup}>
            <label className={styles.formLabel}>
              Amount
            </label>
            <input
              type="text"
              value={amount}
              onChange={handleAmountChange}
              placeholder="Enter amount"
              className={styles.formInput}
            />
          </div>

          <div className={styles.formGroup}>
            <label className={styles.formLabel}>
              From
            </label>
            <select
              value={fromCurrency}
              onChange={(e) => setFromCurrency(e.target.value)}
              className={styles.formSelect}
            >
              {currencies.map((currency) => (
                <option key={currency.code} value={currency.code}>
                  {currency.flag} {currency.code} - {currency.name}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.swapButtonContainer}>
            <button
              onClick={swapCurrencies}
              className={styles.swapButton}
              title="Swap currencies"
            >
              <ArrowRightLeft size={20} />
            </button>
          </div>

          <div className={styles.formGroup}>
            <label className={styles.formLabel}>
              To
            </label>
            <select
              value={toCurrency}
              onChange={(e) => setToCurrency(e.target.value)}
              className={styles.formSelect}
            >
              {currencies.map((currency) => (
                <option key={currency.code} value={currency.code}>
                  {currency.flag} {currency.code} - {currency.name}
                </option>
              ))}
            </select>
          </div>

          {/* Debug Info */}
          {/* <div className={styles.debugInfo}>
            <strong>Debug Info:</strong>
            <br />From: {fromCurrency} | To: {toCurrency} | Rate: {exchangeRate} | Amount: {amount}
            <br />
            <button onClick={testConversion} className={styles.debugButton}>
              Test Conversion in Console
            </button>
          </div> */}

          <div className={styles.resultCard}>
            {loading ? (
              <div className={styles.loading}>
                <RefreshCw size={24} />
                <span>Loading...</span>
              </div>
            ) : error ? (
              <div className={styles.error}>
                <p>{error}</p>
                <button
                  onClick={fetchExchangeRate}
                  className={styles.errorButton}
                >
                  Try Again
                </button>
              </div>
            ) : (
              <div>
                <div className={styles.resultAmount}>
                  {convertedAmount} {toCurrency}
                </div>
                <div className={styles.resultDescription}>
                  {amount} {fromCurrency} = {convertedAmount} {toCurrency}
                </div>
              </div>
            )}
          </div>

          {exchangeRate && !loading && !error && (
            <div className={styles.rateInfo}>
              <div className={styles.rateInfoLeft}>
                <TrendingUp size={16} />
                <span>
                  1 {fromCurrency} = {exchangeRate.toFixed(4)} {toCurrency}
                </span>
              </div>
              {lastUpdated && (
                <span>Updated: {lastUpdated}</span>
              )}
            </div>
          )}
        </div>

        <div className={styles.refreshButtonContainer}>
          <button
            onClick={fetchExchangeRate}
            disabled={loading}
            className={styles.refreshButton}
          >
            <RefreshCw size={16} className={loading ? styles.loading : ''} />
            Refresh Rates
          </button>
        </div>

       
      </div>
    </div>
  );
};

export default CurrencyConverter;