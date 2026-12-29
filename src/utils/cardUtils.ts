export type CardBrand = 'visa' | 'mastercard' | 'amex' | 'discover' | 'unknown';

export interface CardFormValues {
  cardholderName: string;
  number: string;
  expiry: string;
  cvv: string;
  postalCode: string;
}

export interface CardFieldErrors {
  cardholderName?: string;
  number?: string;
  expiry?: string;
  cvv?: string;
  postalCode?: string;
}

export interface SavedCard {
  id: string;
  brand: CardBrand;
  last4: string;
  expiry: string;
  cardholderName: string;
  postalCode: string;
  label: string;
}

export const stripNonDigits = (value: string): string => value.replace(/\D/g, '');

export const detectCardBrand = (input: string): CardBrand => {
  const digits = stripNonDigits(input);
  if (!digits) return 'unknown';

  if (/^4/.test(digits)) return 'visa';
  if (/^3[47]/.test(digits)) return 'amex';
  if (/^(5[1-5]|222[1-9]|22[3-9]\d|2[3-6]\d{2}|27[01]\d|2720)/.test(digits)) return 'mastercard';
  if (/^(6011|65|64[4-9])/.test(digits)) return 'discover';

  return 'unknown';
};

export const getCardBrandLabel = (brand: CardBrand): string => {
  switch (brand) {
    case 'visa':
      return 'Visa';
    case 'mastercard':
      return 'Mastercard';
    case 'amex':
      return 'American Express';
    case 'discover':
      return 'Discover';
    default:
      return 'Card';
  }
};

export const getMaxCardDigits = (brand: CardBrand): number => (brand === 'amex' ? 15 : 16);

export const getExpectedCvvLength = (brand: CardBrand): number => (brand === 'amex' ? 4 : 3);

export const formatCardNumber = (input: string, forcedBrand?: CardBrand): string => {
  const rawDigits = stripNonDigits(input);
  const brand = forcedBrand ?? detectCardBrand(rawDigits);
  const maxLen = getMaxCardDigits(brand);
  const digits = rawDigits.slice(0, maxLen);

  if (brand === 'amex') {
    const p1 = digits.slice(0, 4);
    const p2 = digits.slice(4, 10);
    const p3 = digits.slice(10, 15);
    return [p1, p2, p3].filter(Boolean).join(' ');
  }

  const groups: string[] = [];
  for (let i = 0; i < digits.length; i += 4) {
    groups.push(digits.slice(i, i + 4));
  }
  return groups.join(' ');
};

export const formatExpiry = (input: string): string => {
  const digits = stripNonDigits(input).slice(0, 4);
  if (digits.length === 0) return '';

  // Auto-pad single digit months 2..9 -> 02..09
  if (digits.length === 1 && Number(digits) > 1) {
    return `0${digits}/`;
  }

  let month = digits.slice(0, 2);
  if (month.length === 2) {
    const monthNum = Number(month);
    if (monthNum === 0) month = '01';
    else if (monthNum > 12) month = '12';
  }

  if (digits.length <= 2) {
    return month;
  }

  return `${month}/${digits.slice(2, 4)}`;
};

export const formatCvv = (input: string, brand: CardBrand): string => {
  const maxLen = getExpectedCvvLength(brand);
  return stripNonDigits(input).slice(0, maxLen);
};

export const validateLuhn = (input: string): boolean => {
  const digits = stripNonDigits(input);
  if (digits.length < 13 || digits.length > 19) return false;

  let sum = 0;
  let shouldDouble = false;

  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = Number(digits[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
};

export const validateExpiry = (
  expiry: string,
  now: Date = new Date()
): { valid: boolean; message?: string } => {
  const trimmed = expiry.trim();
  const match = /^(\d{2})\/(\d{2})$/.exec(trimmed);
  if (!match) {
    return { valid: false, message: 'Enter expiration as MM/YY.' };
  }

  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);

  if (month < 1 || month > 12) {
    return { valid: false, message: 'Enter a valid month (01–12).' };
  }

  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  if (year < currentYear || (year === currentYear && month < currentMonth)) {
    return { valid: false, message: 'This card has expired.' };
  }

  if (year > currentYear + 20) {
    return { valid: false, message: 'Enter a valid expiration year.' };
  }

  return { valid: true };
};

export const validateCvv = (
  cvv: string,
  brand: CardBrand
): { valid: boolean; message?: string } => {
  const digits = stripNonDigits(cvv);
  const expected = getExpectedCvvLength(brand);
  if (digits.length !== expected) {
    return {
      valid: false,
      message: `Enter a ${expected}-digit security code.`,
    };
  }
  return { valid: true };
};

export const validatePostalCode = (
  postalCode: string
): { valid: boolean; message?: string } => {
  const cleaned = postalCode.trim();
  if (!cleaned) {
    return { valid: false, message: 'Enter billing ZIP or postal code.' };
  }
  if (!/^[A-Za-z0-9\s-]{3,10}$/.test(cleaned)) {
    return { valid: false, message: 'Enter a valid ZIP or postal code.' };
  }
  return { valid: true };
};

export const validateCardForm = (
  values: CardFormValues,
  now: Date = new Date()
): { isValid: boolean; errors: CardFieldErrors; brand: CardBrand } => {
  const errors: CardFieldErrors = {};
  const digits = stripNonDigits(values.number);
  const brand = detectCardBrand(digits);
  const requiredDigits = getMaxCardDigits(brand);

  if (!values.cardholderName.trim() || values.cardholderName.trim().length < 2) {
    errors.cardholderName = 'Enter the name printed on the card.';
  }

  if (digits.length < requiredDigits) {
    errors.number =
      brand === 'amex'
        ? 'American Express numbers require 15 digits.'
        : 'Enter a complete 16-digit card number.';
  } else if (!validateLuhn(digits)) {
    errors.number = 'Check the card number — it does not appear valid.';
  }

  const expiryCheck = validateExpiry(values.expiry, now);
  if (!expiryCheck.valid) {
    errors.expiry = expiryCheck.message;
  }

  const cvvCheck = validateCvv(values.cvv, brand);
  if (!cvvCheck.valid) {
    errors.cvv = cvvCheck.message;
  }

  const zipCheck = validatePostalCode(values.postalCode);
  if (!zipCheck.valid) {
    errors.postalCode = zipCheck.message;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    brand,
  };
};

export const getCardPreviewGroups = (input: string, brand: CardBrand): string[] => {
  const digits = stripNonDigits(input);
  if (brand === 'amex') {
    const padded = digits.padEnd(15, '•');
    return [padded.slice(0, 4), padded.slice(4, 10), padded.slice(10, 15)];
  }
  const padded = digits.padEnd(16, '•');
  return [
    padded.slice(0, 4),
    padded.slice(4, 8),
    padded.slice(8, 12),
    padded.slice(12, 16),
  ];
};
