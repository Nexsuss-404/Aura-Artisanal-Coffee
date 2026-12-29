import test from 'node:test';
import assert from 'node:assert/strict';
import {
  detectCardBrand,
  formatCardNumber,
  formatExpiry,
  validateLuhn,
  validateExpiry,
  validateCvv,
  validateCardForm,
  getCardPreviewGroups,
} from './cardUtils';

test('detectCardBrand recognizes Visa, Mastercard, Amex, Discover, and unknown', () => {
  assert.equal(detectCardBrand('4242'), 'visa');
  assert.equal(detectCardBrand('5425 2334'), 'mastercard');
  assert.equal(detectCardBrand('2221 0000'), 'mastercard');
  assert.equal(detectCardBrand('3782 8224'), 'amex');
  assert.equal(detectCardBrand('3411 1111'), 'amex');
  assert.equal(detectCardBrand('6011 1111'), 'discover');
  assert.equal(detectCardBrand('9999'), 'unknown');
});

test('formatCardNumber groups 4-4-4-4 for Visa and 4-6-5 for Amex', () => {
  assert.equal(formatCardNumber('4242424242424242'), '4242 4242 4242 4242');
  assert.equal(formatCardNumber('378282246310005'), '3782 822463 10005');
  assert.equal(formatCardNumber('378282246310005999'), '3782 822463 10005');
});

test('formatExpiry handles auto slash and month clamping', () => {
  assert.equal(formatExpiry('0829'), '08/29');
  assert.equal(formatExpiry('8'), '08/');
  assert.equal(formatExpiry('1929'), '12/29');
  assert.equal(formatExpiry('0029'), '01/29');
});

test('validateLuhn validates genuine test numbers and rejects bad checksums', () => {
  assert.equal(validateLuhn('4242 4242 4242 4242'), true);
  assert.equal(validateLuhn('3782 822463 10005'), true);
  assert.equal(validateLuhn('4242 4242 4242 4243'), false);
  assert.equal(validateLuhn('12345'), false);
});

test('validateExpiry checks expiration against reference date', () => {
  const refDate = new Date(2026, 11, 28); // Dec 2026
  assert.equal(validateExpiry('12/26', refDate).valid, true);
  assert.equal(validateExpiry('01/27', refDate).valid, true);
  assert.equal(validateExpiry('11/26', refDate).valid, false);
  assert.equal(validateExpiry('13/28', refDate).valid, false);
  assert.equal(validateExpiry('08', refDate).valid, false);
});

test('validateCvv requires 4 digits for Amex and 3 digits for Visa', () => {
  assert.equal(validateCvv('123', 'visa').valid, true);
  assert.equal(validateCvv('1234', 'visa').valid, false);
  assert.equal(validateCvv('1234', 'amex').valid, true);
  assert.equal(validateCvv('123', 'amex').valid, false);
});

test('validateCardForm validates complete card payload and returns field errors on invalid input', () => {
  const refDate = new Date(2026, 11, 28);
  const validResult = validateCardForm(
    {
      cardholderName: 'Camille Laurent',
      number: '4242 4242 4242 4242',
      expiry: '08/29',
      cvv: '892',
      postalCode: '90013',
    },
    refDate
  );
  assert.equal(validResult.isValid, true);
  assert.equal(validResult.brand, 'visa');

  const invalidResult = validateCardForm(
    {
      cardholderName: '',
      number: '4242 4242 4242 4243',
      expiry: '01/24',
      cvv: '12',
      postalCode: '',
    },
    refDate
  );
  assert.equal(invalidResult.isValid, false);
  assert.ok(invalidResult.errors.cardholderName);
  assert.ok(invalidResult.errors.number);
  assert.ok(invalidResult.errors.expiry);
  assert.ok(invalidResult.errors.cvv);
  assert.ok(invalidResult.errors.postalCode);
});

test('getCardPreviewGroups pads partial input cleanly', () => {
  assert.deepEqual(getCardPreviewGroups('424212', 'visa'), ['4242', '12••', '••••', '••••']);
  assert.deepEqual(getCardPreviewGroups('378282', 'amex'), ['3782', '82••••', '•••••']);
});
