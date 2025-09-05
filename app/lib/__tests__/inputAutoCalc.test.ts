import { describe, it, expect } from 'vitest';
import { applyInputUpdate } from '../inputAutoCalc';
import type { Inputs } from '../../types';

function baseInputs(overrides: Partial<Inputs> = {}): Inputs {
  return {
    totalHousePrice: 2_000_000,
    downPayment: 600_000,
    loanType: 'commercial',
    commercialLoanAmount: 1_400_000,
    providentLoanAmount: 0,
    loanTermYears: 30,
    commercialRateChanges: [{ month: 1, rate: 3.95 }],
    providentRateChanges: [{ month: 1, rate: 3.1 }],
    repaymentMethod: 'equal_principal_interest',
    ...overrides,
  };
}

describe('applyInputUpdate - auto calculation of loan amounts', () => {
  it('recomputes amounts when totalHousePrice changes (commercial)', () => {
    const prev = baseInputs({ loanType: 'commercial', commercialLoanAmount: 0 });
    const next = applyInputUpdate(prev, { totalHousePrice: 2_100_000 });
    expect(next.commercialLoanAmount).toBe(2_100_000 - prev.downPayment);
    expect(next.providentLoanAmount).toBe(0);
  });

  it('recomputes amounts when totalHousePrice changes (provident)', () => {
    const prev = baseInputs({ loanType: 'provident', providentLoanAmount: 0, commercialLoanAmount: 0 });
    const next = applyInputUpdate(prev, { totalHousePrice: 2_100_000 });
    expect(next.providentLoanAmount).toBe(2_100_000 - prev.downPayment);
    expect(next.commercialLoanAmount).toBe(0);
  });

  it('recomputes amounts when totalHousePrice changes (combined default)', () => {
    const prev = baseInputs({ loanType: 'combined', commercialLoanAmount: 0, providentLoanAmount: 0 });
    const next = applyInputUpdate(prev, { totalHousePrice: 2_100_000 });
    expect(next.commercialLoanAmount).toBe(2_100_000 - prev.downPayment);
    expect(next.providentLoanAmount).toBe(0);
  });

  it('recomputes on loanType change to commercial', () => {
    const prev = baseInputs({ loanType: 'combined', commercialLoanAmount: 500_000, providentLoanAmount: 900_000 });
    const next = applyInputUpdate(prev, { loanType: 'commercial' });
    expect(next.commercialLoanAmount).toBe(prev.totalHousePrice - prev.downPayment);
    expect(next.providentLoanAmount).toBe(0);
  });

  it('recomputes on loanType change to provident', () => {
    const prev = baseInputs({ loanType: 'combined', commercialLoanAmount: 500_000, providentLoanAmount: 900_000 });
    const next = applyInputUpdate(prev, { loanType: 'provident' });
    expect(next.providentLoanAmount).toBe(prev.totalHousePrice - prev.downPayment);
    expect(next.commercialLoanAmount).toBe(0);
  });

  it('combined: editing commercial updates provident to keep total', () => {
    const prev = baseInputs({ loanType: 'combined', commercialLoanAmount: 1_000_000, providentLoanAmount: 400_000, _lastEdited: 'commercial' });
    const next = applyInputUpdate(prev, { commercialLoanAmount: 1_100_000, _lastEdited: 'commercial' });
    const loanAmount = prev.totalHousePrice - prev.downPayment;
    expect(next.providentLoanAmount).toBe(Math.max(0, loanAmount - next.commercialLoanAmount));
  });

  it('combined: editing provident updates commercial to keep total', () => {
    const prev = baseInputs({ loanType: 'combined', commercialLoanAmount: 1_000_000, providentLoanAmount: 400_000, _lastEdited: 'provident' });
    const next = applyInputUpdate(prev, { providentLoanAmount: 300_000, _lastEdited: 'provident' });
    const loanAmount = prev.totalHousePrice - prev.downPayment;
    expect(next.commercialLoanAmount).toBe(Math.max(0, loanAmount - next.providentLoanAmount));
  });

  it('base value change clears manual edits and reapplies default distribution', () => {
    const prev = baseInputs({ loanType: 'combined', commercialLoanAmount: 800_000, providentLoanAmount: 600_000, _lastEdited: 'commercial' });
    const next = applyInputUpdate(prev, { downPayment: 700_000 });
    const loanAmount = prev.totalHousePrice - 700_000;
    expect(next.commercialLoanAmount).toBe(loanAmount);
    expect(next.providentLoanAmount).toBe(0);
    expect(next._lastEdited).toBeUndefined();
  });

  it('when loanAmount <= 0, amounts are zeroed', () => {
    const prev = baseInputs({ downPayment: 2_000_000 });
    const next = applyInputUpdate(prev, { loanType: 'combined' });
    expect(next.commercialLoanAmount).toBe(0);
    expect(next.providentLoanAmount).toBe(0);
  });
});
