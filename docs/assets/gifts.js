'use strict';
// Bank of Tanzania indicative midpoints for 14 December 2026.
const unitsPerUSD = {USD: 1, TZS: 2681.15095, GBP: 2681.15095 / 3453.85865};
window.HopGifts = {
  maxAmount: 1000000000,
  currency(value) {
    return Object.hasOwn(unitsPerUSD, value) ? value : 'USD';
  },
  convert(amount, from, to) {
    const scale = to === 'TZS' ? 1 : 100;
    return Math.round(amount / unitsPerUSD[from] * unitsPerUSD[to] * scale) / scale;
  },
  format(amount, currency) {
    return new Intl.NumberFormat('en-GB', {style:'currency', currency, currencyDisplay:currency === 'TZS' ? 'code' : 'narrowSymbol', minimumFractionDigits:0, maximumFractionDigits:currency === 'TZS' ? 0 : 2}).format(amount);
  },
  amount(mode, children, currency = 'USD') {
    return this.convert(children * (mode === 'annual' ? 1440 : 120), 'USD', currency);
  },
  read(params) {
    const mode = params.get('mode');
    const currency = this.currency(params.get('currency'));
    if (mode === 'once') {
      const raw = params.get('amount') || '';
      const amount = Number(raw);
      const purpose = params.get('purpose');
      const purposes = ['Where most needed', 'Everyday care', 'Meals', 'Education', 'Health and wellbeing'];
      if (!/^\d+(?:\.\d{1,2})?$/.test(raw) || !Number.isSafeInteger(Math.round(amount * 100)) || amount < 1 || amount > this.maxAmount || (currency === 'TZS' && !Number.isInteger(amount)) || !purposes.includes(purpose)) return null;
      return {mode, amount, purpose, currency};
    }
    const children = Number(params.get('children'));
    if (!['sponsor', 'annual'].includes(mode) || !Number.isSafeInteger(children) || children < 1) return null;
    const amount = this.amount(mode, children, currency);
    if (!Number.isFinite(amount) || amount > this.maxAmount) return null;
    return {mode, children, amount, currency, purpose:'Child sponsorship'};
  }
};
