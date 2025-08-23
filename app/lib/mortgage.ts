import type { CalcResult, RateChange, RepaymentMethod, ScheduleRow } from "../types";

// Calculate mortgage schedule supporting dynamic rate changes and two methods
export function calculateMortgage(
  principal: number,
  rateChanges: RateChange[],
  years: number,
  method: RepaymentMethod
): CalcResult {
  if (principal <= 0 || years <= 0) {
    return { schedule: [], totalInterest: 0, totalRepayment: 0 };
  }

  const months = years * 12;
  const rateMap = new Map<number, number>();
  for (const rc of rateChanges) {
    rateMap.set(rc.month, (rc.rate || 0) / 100 / 12);
  }

  const schedule: ScheduleRow[] = [];
  let remainingPrincipal = principal;
  let currentMonthlyRate = rateMap.get(1) ?? 0;
  let monthlyPayment = 0;

  if (method === "equal_principal_interest") {
    monthlyPayment = getEpiPayment(remainingPrincipal, currentMonthlyRate, months);
  }

  for (let i = 1; i <= months; i++) {
    if (rateMap.has(i)) {
      currentMonthlyRate = rateMap.get(i)!;
      if (method === "equal_principal_interest") {
        monthlyPayment = getEpiPayment(
          remainingPrincipal,
          currentMonthlyRate,
          months - i + 1
        );
      }
    }

    const interestForMonth = remainingPrincipal * currentMonthlyRate;
    let principalForMonth = 0;
    let totalPayment = 0;

    if (method === "equal_principal_interest") {
      principalForMonth = monthlyPayment - interestForMonth;
      totalPayment = monthlyPayment;
    } else {
      // equal_principal
      principalForMonth = principal / months;
      totalPayment = principalForMonth + interestForMonth;
    }

    if (remainingPrincipal < principalForMonth) {
      // Final payment adjustment
      principalForMonth = remainingPrincipal;
      totalPayment = principalForMonth + interestForMonth;
    }

    remainingPrincipal -= principalForMonth;

    schedule.push({
      month: i,
      totalPayment,
      principal: principalForMonth,
      interest: interestForMonth,
      remainingPrincipal: remainingPrincipal < 0 ? 0 : remainingPrincipal,
      remainingInterest: 0, // filled later
    });
  }

  const totalInterest = schedule.reduce((acc, cur) => acc + cur.interest, 0);
  const totalRepayment = principal + totalInterest;

  // remainingInterest accumulation from tail to head
  let cumulativeInterest = 0;
  for (let i = 0; i < schedule.length; i++) {
    cumulativeInterest += schedule[i].interest;
    schedule[i].remainingInterest = totalInterest - cumulativeInterest;
  }

  return { schedule, totalInterest, totalRepayment };
}

export function getEpiPayment(p: number, r: number, m: number): number {
  if (m <= 0) return 0;
  if (r === 0) return p / m;
  const pow = Math.pow(1 + r, m);
  return (p * r * pow) / (pow - 1);
}
