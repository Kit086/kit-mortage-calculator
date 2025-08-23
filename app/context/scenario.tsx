import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import { calculateMortgage } from "../lib/mortgage";
import type { Inputs, Scenario } from "../types";

interface ScenarioContextValue {
  inputs: Inputs;
  scenarios: Scenario[];
  selectedMonth: number;
  detailedViewMode: "byMonth" | "fullTable";
  updateInputs: (partial: Partial<Inputs>) => void;
  addScenario: (name?: string) => void;
  cloneScenario: (scenario: Scenario) => void;
  renameScenario: (id: number, name: string) => void;
  toggleVisibility: (id: number) => void;
  deleteScenario: (id: number) => void;
  setSelectedMonth: (m: number) => void;
  setDetailedViewMode: (m: "byMonth" | "fullTable") => void;
}

const defaultInputs: Inputs = {
  totalHousePrice: 2000000,
  downPayment: 600000,
  loanType: "commercial",
  commercialLoanAmount: 1400000,
  providentLoanAmount: 0,
  loanTermYears: 30,
  commercialRateChanges: [{ month: 1, rate: 3.95 }],
  providentRateChanges: [{ month: 1, rate: 3.1 }],
  repaymentMethod: "equal_principal_interest",
};

const ScenarioContext = createContext<ScenarioContextValue | null>(null);

export function ScenarioProvider({ children }: { children: React.ReactNode }) {
  const [inputs, setInputs] = useState<Inputs>(defaultInputs);
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [selectedMonth, setSelectedMonth] = useState<number>(1);
  const [detailedViewMode, setDetailedViewMode] = useState<"byMonth" | "fullTable">("byMonth");

  const updateInputs = useCallback((partial: Partial<Inputs>) => {
    setInputs((prev) => ({ ...prev, ...partial }));
  }, []);

  const randomColor = () => {
    const h = Math.floor(Math.random() * 360);
    const s = 70;
    const l = 50;
    return `hsl(${h} ${s}% ${l}%)`;
  };

  const addScenario = useCallback((name?: string) => {
    const {
      loanType,
      commercialLoanAmount,
      providentLoanAmount,
      loanTermYears,
      commercialRateChanges,
      providentRateChanges,
      repaymentMethod,
    } = inputs;

    const effectiveComm = loanType === "commercial" || loanType === "combined" ? commercialLoanAmount : 0;
    const effectiveProv = loanType === "provident" || loanType === "combined" ? providentLoanAmount : 0;

    const commResult = calculateMortgage(effectiveComm, commercialRateChanges, loanTermYears, repaymentMethod);
    const provResult = calculateMortgage(effectiveProv, providentRateChanges, loanTermYears, repaymentMethod);

    const totalLoanAmount = effectiveComm + effectiveProv;

    const combinedSchedule = Array.from({ length: loanTermYears * 12 }, (_, i) => {
      const c = commResult.schedule[i] || { totalPayment: 0, principal: 0, interest: 0, remainingPrincipal: 0, remainingInterest: 0 };
      const p = provResult.schedule[i] || { totalPayment: 0, principal: 0, interest: 0, remainingPrincipal: 0, remainingInterest: 0 };
      return {
        month: i + 1,
        totalPayment: c.totalPayment + p.totalPayment,
        principal: c.principal + p.principal,
        interest: c.interest + p.interest,
        remainingPrincipal: c.remainingPrincipal + p.remainingPrincipal,
        remainingInterest: c.remainingInterest + p.remainingInterest,
      };
    });

    const totalInterest = commResult.totalInterest + provResult.totalInterest;

    const newScenario: Scenario = {
      id: Date.now(),
      name: name || (scenarios.length === 0 ? "基准方案" : `方案 ${String.fromCharCode(65 + scenarios.length)}`),
      inputs: { ...inputs, totalLoanAmount },
      visible: true,
      color: randomColor(),
      result: {
        summary: {
          totalInterest,
          totalRepayment: totalLoanAmount + totalInterest,
          firstMonthPayment: combinedSchedule[0]?.totalPayment || 0,
        },
        schedule: combinedSchedule,
      },
    };

    setScenarios((prev) => [...prev, newScenario]);
  }, [inputs, scenarios.length]);

  const cloneScenario = useCallback((scenario: Scenario) => {
    setInputs(scenario.inputs);
  }, []);

  const renameScenario = useCallback((id: number, name: string) => {
    setScenarios((prev) => prev.map((s) => (s.id === id ? { ...s, name } : s)));
  }, []);

  const toggleVisibility = useCallback((id: number) => {
    setScenarios((prev) => prev.map((s) => (s.id === id ? { ...s, visible: !s.visible } : s)));
  }, []);

  const deleteScenario = useCallback((id: number) => {
    setScenarios((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const value = useMemo<ScenarioContextValue>(
    () => ({
      inputs,
      scenarios,
      selectedMonth,
      detailedViewMode,
      updateInputs,
      addScenario,
      cloneScenario,
      renameScenario,
      toggleVisibility,
      deleteScenario,
      setSelectedMonth,
      setDetailedViewMode,
    }),
    [inputs, scenarios, selectedMonth, detailedViewMode, addScenario, updateInputs, cloneScenario, renameScenario, toggleVisibility, deleteScenario]
  );

  return <ScenarioContext.Provider value={value}>{children}</ScenarioContext.Provider>;
}

export function useScenario() {
  const ctx = useContext(ScenarioContext);
  if (!ctx) throw new Error("useScenario must be used within ScenarioProvider");
  return ctx;
}
