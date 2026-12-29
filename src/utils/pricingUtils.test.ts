import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getEffectiveUnitPrice,
  getProductCustomizationConfig,
  buildCartItemId,
  calculateOrderTotals,
  FREE_COURIER_THRESHOLD,
  COURIER_FEE,
} from './pricingUtils';
import { Product } from '../types';

const sampleSignature: Product = {
  id: 'sig-orange-blossom',
  name: 'Orange Blossom & Cardamom Macchiato',
  subtitle: 'Distilled neroli essence',
  category: 'signatures',
  price: 6.75,
  description: 'Double ristretto over hand-whipped oat milk cream.',
  image: '/img.jpg',
  tastingNotes: ['Orange Blossom'],
  isDailySpecial: true,
  specialDiscountPercent: 15,
  rating: 4.9,
};

test('getEffectiveUnitPrice applies seasonal discount accurately', () => {
  assert.equal(getEffectiveUnitPrice(sampleSignature), 5.74);
  assert.equal(
    getEffectiveUnitPrice({ ...sampleSignature, isDailySpecial: false }),
    6.75
  );
});

test('getProductCustomizationConfig returns tailored options per category', () => {
  const sigConfig = getProductCustomizationConfig(sampleSignature);
  assert.equal(sigConfig.sizes.length, 3);
  assert.ok(sigConfig.milks && sigConfig.milks.length >= 3);
  assert.ok(sigConfig.shots && sigConfig.shots.length >= 2);

  const beansConfig = getProductCustomizationConfig({
    ...sampleSignature,
    id: 'bean-kenya',
    category: 'beans',
  });
  assert.equal(beansConfig.milks, undefined);
  assert.equal(beansConfig.preparations[0].label, 'Whole Bean');
});

test('buildCartItemId distinguishes customized variants of the same coffee', () => {
  const idA = buildCartItemId('sig-1', {
    size: '8oz House',
    preparation: 'Steamed Hot',
    milk: 'Barista Oat Milk',
  });
  const idB = buildCartItemId('sig-1', {
    size: '12oz Tall',
    preparation: 'Over Crystal Ice',
    milk: 'Barista Oat Milk',
  });
  assert.notEqual(idA, idB);
});

test('calculateOrderTotals applies courier fee below threshold and waives it at $35+', () => {
  const pickupTotals = calculateOrderTotals({
    items: [{ totalPrice: 20 }],
    promoDiscountPercent: 0,
    tipPercent: 18,
    fulfillmentType: 'pickup',
  });
  assert.equal(pickupTotals.deliveryFee, 0);
  assert.equal(pickupTotals.tax, 1.75);
  assert.equal(pickupTotals.tip, 3.6);
  assert.equal(pickupTotals.bagEstimatedTotal, 21.75);
  assert.equal(pickupTotals.total, 25.35);

  const deliveryBelowThreshold = calculateOrderTotals({
    items: [{ totalPrice: 20 }],
    promoDiscountPercent: 0,
    tipPercent: 18,
    fulfillmentType: 'delivery',
  });
  assert.equal(deliveryBelowThreshold.deliveryFee, COURIER_FEE);
  assert.equal(deliveryBelowThreshold.total, 29.85);

  const deliveryAtThreshold = calculateOrderTotals({
    items: [{ totalPrice: FREE_COURIER_THRESHOLD }],
    promoDiscountPercent: 10,
    tipPercent: null,
    fulfillmentType: 'delivery',
  });
  assert.equal(deliveryAtThreshold.deliveryFee, 0);
  assert.equal(deliveryAtThreshold.discount, 3.5);
  assert.equal(deliveryAtThreshold.tip, 0);
});
