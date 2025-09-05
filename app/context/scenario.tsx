import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { calculateMortgage } from "../lib/mortgage";
import type { Inputs, Scenario } from "../types";

interface ScenarioContextValue {
  inputs: Inputs;
  scenarios: Scenario[];
  baselineId?: number;
  selectedMonth: number;
  detailedViewMode: "byMonth" | "fullTable";
  updateInputs: (partial: Partial<Inputs>) => void;
  addScenario: (name?: string) => void;
  cloneScenario: (scenario: Scenario) => void;
  renameScenario: (id: number, name: string) => void;
  setNote: (id: number, note: string) => void;
  toggleVisibility: (id: number) => void;
  removeFromCompare: (id: number) => void; // only hide from compare
  deleteScenario: (id: number) => void; // permanently delete (manage page)
  setSelectedMonth: (m: number) => void;
  setDetailedViewMode: (m: "byMonth" | "fullTable") => void;
  setBaselineId: (id: number) => void;
  replaceScenarios: (next: Scenario[]) => void; // for import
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
  const [baselineId, setBaselineId] = useState<number | undefined>(undefined);
  const [selectedMonth, setSelectedMonth] = useState<number>(1);
  const [detailedViewMode, setDetailedViewMode] = useState<"byMonth" | "fullTable">("byMonth");
  const [isHydrated, setIsHydrated] = useState(false);

  // hydrate from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem("mortgage_scenarios_v1");
      if (raw) {
        const data = JSON.parse(raw);
        if (data.inputs) setInputs(data.inputs);
        if (Array.isArray(data.scenarios)) setScenarios(data.scenarios);
        if (typeof data.baselineId === 'number') setBaselineId(data.baselineId);
      }
    } catch {}
    finally {
      setIsHydrated(true);
    }
  }, []);

  // persist to localStorage
  useEffect(() => {
    if (!isHydrated) return; // avoid overwriting existing storage before hydration completes
    try {
      localStorage.setItem("mortgage_scenarios_v1", JSON.stringify({ inputs, scenarios, baselineId }));
    } catch {}
  }, [inputs, scenarios, baselineId, isHydrated]);

  const updateInputs = useCallback((partial: Partial<Inputs>) => {
    setInputs((prev) => {
      const next = { ...prev, ...partial };
      const loanAmount = next.totalHousePrice - next.downPayment;

      if ('totalHousePrice' in partial || 'downPayment' in partial) {
        // 当房款总额或首付改变时，清空贷款金额
        next.commercialLoanAmount = 0;
        next.providentLoanAmount = 0;
        next._lastEdited = undefined;
        if (loanAmount > 0) {
          if (next.loanType === 'commercial') {
            next.commercialLoanAmount = loanAmount;
          } else if (next.loanType === 'provident') {
            next.providentLoanAmount = loanAmount;
          } else if (next.loanType === 'combined') {
            next.commercialLoanAmount = loanAmount;
            next.providentLoanAmount = 0;
          }
        }
      } else if ('loanType' in partial) {
        // 当贷款类型改变时，重新计算贷款金额
        if (loanAmount > 0) {
          if (next.loanType === 'commercial') {
            next.commercialLoanAmount = loanAmount;
            next.providentLoanAmount = 0;
          } else if (next.loanType === 'provident') {
            next.commercialLoanAmount = 0;
            next.providentLoanAmount = loanAmount;
          } else if (next.loanType === 'combined') {
            next.commercialLoanAmount = loanAmount;
            next.providentLoanAmount = 0;
            next._lastEdited = undefined;
          }
        }
      } else if ('commercialLoanAmount' in partial && next.loanType === 'combined' && next._lastEdited === 'commercial') {
        next.providentLoanAmount = loanAmount - next.commercialLoanAmount;
      } else if ('providentLoanAmount' in partial && next.loanType === 'combined' && next._lastEdited === 'provident') {
        next.commercialLoanAmount = loanAmount - next.providentLoanAmount;
      }

      return next;
    });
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
      createdAt: Date.now(),
      result: {
        summary: {
          totalInterest,
          totalRepayment: totalLoanAmount + totalInterest,
          firstMonthPayment: combinedSchedule[0]?.totalPayment || 0,
        },
        schedule: combinedSchedule,
      },
    };

    setScenarios((prev) => {
      const next = [...prev, newScenario];
      // initialize baseline if not set and this is the first visible
      if (!baselineId) {
        setBaselineId(newScenario.id);
      }
      return next;
    });
  }, [inputs, scenarios.length, baselineId]);

  const cloneScenario = useCallback((scenario: Scenario) => {
    setInputs(scenario.inputs);
  }, []);

  const renameScenario = useCallback((id: number, name: string) => {
    setScenarios((prev) => prev.map((s) => (s.id === id ? { ...s, name } : s)));
  }, []);

  const setNote = useCallback((id: number, note: string) => {
    setScenarios((prev) => prev.map((s) => (s.id === id ? { ...s, note } : s)));
  }, []);

  const toggleVisibility = useCallback((id: number) => {
    setScenarios((prev) => prev.map((s) => (s.id === id ? { ...s, visible: !s.visible } : s)));
  }, []);

  const removeFromCompare = useCallback((id: number) => {
    setScenarios((prev) => prev.map((s) => (s.id === id ? { ...s, visible: false } : s)));
    setBaselineId((curr) => (curr === id ? undefined : curr));
  }, []);

  const deleteScenario = useCallback((id: number) => {
    setScenarios((prev) => prev.filter((s) => s.id !== id));
    setBaselineId((curr) => (curr === id ? undefined : curr));
  }, []);

  const replaceScenarios = useCallback((next: Scenario[]) => {
    setScenarios(next);
    // reset baseline to first visible if possible
    const firstVisible = next.find((s) => s.visible);
    setBaselineId(firstVisible?.id);
  }, []);

  const value = useMemo<ScenarioContextValue>(
    () => ({
      inputs,
      scenarios,
      baselineId,
      selectedMonth,
      detailedViewMode,
      updateInputs,
      addScenario,
      cloneScenario,
      renameScenario,
      setNote,
      toggleVisibility,
      removeFromCompare,
      deleteScenario,
      setSelectedMonth,
      setDetailedViewMode,
      setBaselineId,
      replaceScenarios,
    }),
    [inputs, scenarios, baselineId, selectedMonth, detailedViewMode, addScenario, updateInputs, cloneScenario, renameScenario, setNote, toggleVisibility, removeFromCompare, deleteScenario, replaceScenarios]
  );

  return <ScenarioContext.Provider value={value}>{children}</ScenarioContext.Provider>;
}

export function useScenario() {
  const ctx = useContext(ScenarioContext);
  if (!ctx) throw new Error("useScenario must be used within ScenarioProvider");
  return ctx;
}
