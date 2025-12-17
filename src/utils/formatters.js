export const formatINR = (amount) => {
  const num = Number(amount);
  if (isNaN(num) || num === null || num === undefined) {
    return "₹0";
  }
  return "₹" + num.toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  });
};

const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
const TEENS = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
const UNITS = ['', 'Thousand', 'Lakh', 'Crore'];

const convertHundreds = (num) => {
  let result = '';
  
  if (num >= 100) {
    result += ONES[Math.floor(num / 100)] + ' Hundred ';
    num %= 100;
  }
  
  if (num >= 20) {
    result += TENS[Math.floor(num / 10)] + ' ';
    num %= 10;
  } else if (num >= 10) {
    result += TEENS[num - 10] + ' ';
    return result.trim();
  }
  
  if (num > 0) {
    result += ONES[num] + ' ';
  }
  
  return result.trim();
};

export const numberToWords = (num) => {
  if (num === 0) return 'Zero Rupees';
  if (num < 0) return 'Negative ' + numberToWords(Math.abs(num));
  
  let words = '';
  let unitIndex = 0;
  
  // Handle lakhs and crores separately for Indian numbering system
  if (num >= 10000000) {
    const crores = Math.floor(num / 10000000);
    words += convertHundreds(crores) + ' Crore ';
    num %= 10000000;
  }
  
  if (num >= 100000) {
    const lakhs = Math.floor(num / 100000);
    words += convertHundreds(lakhs) + ' Lakh ';
    num %= 100000;
  }
  
  // Handle thousands
  if (num >= 1000) {
    const thousands = Math.floor(num / 1000);
    words += convertHundreds(thousands) + ' Thousand ';
    num %= 1000;
  }
  
  // Handle remainder
  if (num > 0) {
    words += convertHundreds(num) + ' ';
  }
  
  return (words.trim() + ' Rupees').replace(/\s+/g, ' ');
};

// Utility function for formatting currency without symbol
export const formatCurrency = (amount, options = {}) => {
  const { locale = 'en-IN', currency = 'INR' } = options;
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(amount || 0);
};

// Format number with commas
export const formatNumber = (num) => {
  return Number(num || 0).toLocaleString('en-IN');
};

// Parse currency string to number
export const parseCurrency = (str) => {
  if (!str) return 0;
  const cleaned = str.toString()
    .replace(/[₹,$,]/g, '')
    .replace(/\s+/g, '')
    .trim();
  const num = parseFloat(cleaned);
  return isNaN(num) ? 0 : num;
};