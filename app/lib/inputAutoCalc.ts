import type { Inputs } from "../types";

/**
 * Apply partial input update with auto-calculation rules.
 * This is extracted from ScenarioProvider.updateInputs so it can be unit-tested.
 */
export function applyInputUpdate(prev: Inputs, partial: Partial<Inputs>): Inputs {
  const next: Inputs = { ...prev, ...partial } as Inputs;
  const loanAmount = next.totalHousePrice - next.downPayment;

  if ("totalHousePrice" in partial || "downPayment" in partial) {
    // When base values change, clear loan amounts and recompute by loanType
    next.commercialLoanAmount = 0;
    next.providentLoanAmount = 0;
    next._lastEdited = undefined;
    if (loanAmount > 0) {
      if (next.loanType === "commercial") {
        next.commercialLoanAmount = loanAmount;
      } else if (next.loanType === "provident") {
        next.providentLoanAmount = loanAmount;
      } else if (next.loanType === "combined") {
        next.commercialLoanAmount = loanAmount;
        next.providentLoanAmount = 0;
      }
    }
  } else if ("loanType" in partial) {
    // When type changes, recompute loan allocation
    if (loanAmount > 0) {
      if (next.loanType === "commercial") {
        next.commercialLoanAmount = loanAmount;
        next.providentLoanAmount = 0;
      } else if (next.loanType === "provident") {
        next.commercialLoanAmount = 0;
        next.providentLoanAmount = loanAmount;
      } else if (next.loanType === "combined") {
        next.commercialLoanAmount = loanAmount;
        next.providentLoanAmount = 0;
        next._lastEdited = undefined;
      }
    } else {
      // non-positive loan amount, clear
      next.commercialLoanAmount = 0;
      next.providentLoanAmount = 0;
      next._lastEdited = undefined;
    }
  } else if (
    "commercialLoanAmount" in partial &&
    next.loanType === "combined" &&
    next._lastEdited === "commercial"
  ) {
    next.providentLoanAmount = Math.max(0, loanAmount - next.commercialLoanAmount);
  } else if (
    "providentLoanAmount" in partial &&
    next.loanType === "combined" &&
    next._lastEdited === "provident"
  ) {
    next.commercialLoanAmount = Math.max(0, loanAmount - next.providentLoanAmount);
  }

  return next;
}
