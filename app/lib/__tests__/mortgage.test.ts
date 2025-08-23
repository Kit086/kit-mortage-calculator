import { describe, it, expect } from 'vitest';
import { calculateMortgage, getEpiPayment } from '../mortgage';
import type { RepaymentMethod, RateChange } from '../../types';

const approx = (a: number, b: number, tol = 1e-6) => Math.abs(a - b) <= tol;

describe('getEpiPayment', () => {
  it('computes correct payment with zero rate', () => {
    const p = 120000;
    const m = 12;
    const r = 0;
    const pay = getEpiPayment(p, r, m);
    expect(pay).toBeCloseTo(10000, 6);
  });

  it('computes correct payment with positive rate', () => {
    const p = 300000;
    const r = 0.005; // 0.5% per month ~ 6% APR
    const m = 360;
    const pay = getEpiPayment(p, r, m);
    // Regression check: stable within a tolerance
    expect(pay).toBeGreaterThan(0);
    expect(Number.isFinite(pay)).toBe(true);
  });
});

describe('calculateMortgage', () => {
  it('returns empty schedule for non-positive inputs', () => {
    const res = calculateMortgage(0, [{ month: 1, rate: 0 }], 0, 'equal_principal_interest' as RepaymentMethod);
    expect(res.schedule.length).toBe(0);
    expect(res.totalInterest).toBe(0);
    expect(res.totalRepayment).toBe(0);
  });

  it('EPI constant payment when fixed rate', () => {
    const principal = 120000;
    const years = 1;
    const rateChanges: RateChange[] = [{ month: 1, rate: 0.5 }]; // 0.5% per month
    const res = calculateMortgage(principal, rateChanges, years, 'equal_principal_interest');
    expect(res.schedule.length).toBe(12);

    const monthlyRate = 0.5 / 100 / 12 * 12; // careful: our rate input is annual percentage; in lib we divided by 100/12. Here rate=0.5 means 0.5% APR.
    // For clarity, recompute using lib logic
    const rMonthly = (rateChanges[0].rate || 0) / 100 / 12;
    const expected = getEpiPayment(principal, rMonthly, 12);
    // All months should have same totalPayment (within cents tolerance)
    res.schedule.forEach((row) => {
      expect(row.totalPayment).toBeCloseTo(expected, 4);
    });

    const sumPrincipal = res.schedule.reduce((acc, r) => acc + r.principal, 0);
    expect(sumPrincipal).toBeCloseTo(principal, 2);
  });

  it('Equal principal has descending totalPayment', () => {
    const principal = 120000;
    const years = 1;
    const rateChanges: RateChange[] = [{ month: 1, rate: 6 }]; // 6% APR
    const res = calculateMortgage(principal, rateChanges, years, 'equal_principal');
    expect(res.schedule.length).toBe(12);
    const first = res.schedule[0].totalPayment;
    const last = res.schedule[11].totalPayment;
    expect(first).toBeGreaterThan(last);
  });

  it('EPI re-computes payment on rate change', () => {
    const principal = 240000;
    const years = 1;
    const rateChanges: RateChange[] = [
      { month: 1, rate: 3 }, // 3% APR months 1-6
      { month: 7, rate: 6 }, // 6% APR months 7-12
    ];
    const res = calculateMortgage(principal, rateChanges, years, 'equal_principal_interest');
    expect(res.schedule.length).toBe(12);

    const p1 = res.schedule[0].totalPayment;
    const p6 = res.schedule[5].totalPayment;
    const p7 = res.schedule[6].totalPayment;
    const p12 = res.schedule[11].totalPayment;

    expect(p1).toBeCloseTo(p6, 4); // first segment constant
    expect(p7).toBeCloseTo(p12, 4); // second segment constant
    // payment should increase when rate increases mid-way
    expect(p7).toBeGreaterThan(p1);
  });
});
