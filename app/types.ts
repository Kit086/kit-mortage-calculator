export type RepaymentMethod = "equal_principal_interest" | "equal_principal";

export interface RateChange {
  month: number; // 1-based month index
  rate: number; // percentage, e.g. 3.95
}

export interface ScheduleRow {
  month: number;
  totalPayment: number;
  principal: number;
  interest: number;
  remainingPrincipal: number;
  remainingInterest: number;
}

export interface ResultSummary {
  totalInterest: number;
  totalRepayment: number;
  firstMonthPayment: number;
}

export interface CalcResult {
  schedule: ScheduleRow[];
  totalInterest: number;
  totalRepayment: number;
}

export interface Inputs {
  totalHousePrice: number;
  downPayment: number;
  loanType: "commercial" | "provident" | "combined";
  commercialLoanAmount: number;
  providentLoanAmount: number;
  loanTermYears: number;
  commercialRateChanges: RateChange[];
  providentRateChanges: RateChange[];
  repaymentMethod: RepaymentMethod;
  totalLoanAmount?: number; // computed
  _lastEdited?: 'commercial' | 'provident'; // for auto-calculation in combined mode
}

export interface Scenario {
  id: number;
  name: string;
  inputs: Inputs;
  visible: boolean;
  color?: string; // theme color for this scenario
  createdAt: number; // epoch ms
  note?: string;
  result: {
    summary: ResultSummary;
    schedule: ScheduleRow[];
  };
}
