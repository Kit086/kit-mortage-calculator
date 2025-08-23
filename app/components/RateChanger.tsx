import React from "react";
import type { RateChange } from "../types";

interface Props {
  label: string;
  rateChanges: RateChange[];
  onChange: (changes: RateChange[]) => void;
  loanTermYears: number;
}

export default function RateChanger({ label, rateChanges, onChange, loanTermYears }: Props) {
  const handleAdd = () => {
    const last = rateChanges[rateChanges.length - 1];
    const nextMonth = last ? last.month + 1 : 1;
    onChange([...rateChanges, { month: nextMonth, rate: 0 }]);
  };

  const handleRemove = (index: number) => {
    onChange(rateChanges.filter((_, i) => i !== index));
  };

  const handleUpdate = (index: number, field: keyof RateChange, value: number) => {
    const copy = rateChanges.slice();
    copy[index] = { ...copy[index], [field]: value } as RateChange;
    onChange(copy);
  };

  const getYearMonth = (month: number) => {
    if (month <= 0) return "";
    const year = Math.floor((month - 1) / 12);
    const m = (month - 1) % 12;
    return `第 ${year + 1} 年, 第 ${m + 1} 月`;
  };

  return (
    <div className="form-control">
      <label className="label"><span className="label-text">{label}</span></label>
      <div className="space-y-2">
        {rateChanges.map((rc, index) => (
          <div key={index} className="grid grid-cols-12 gap-2 items-end">
            <div className="col-span-5">
              <label className="label"><span className="label-text-alt">第几期</span></label>
              <input
                type="number"
                min={1}
                max={loanTermYears * 12}
                value={rc.month}
                disabled={index === 0}
                onChange={(e) => handleUpdate(index, 'month', parseInt(e.target.value || '0'))}
                className="input input-bordered w-full input-sm disabled:bg-base-200"
              />
            </div>
            <div className="col-span-5">
              <label className="label"><span className="label-text-alt">利率 (%)</span></label>
              <input
                type="number"
                step={0.01}
                value={rc.rate}
                onChange={(e) => handleUpdate(index, 'rate', parseFloat(e.target.value || '0'))}
                className="input input-bordered w-full input-sm"
              />
            </div>
            <div className="col-span-2">
              {index > 0 && (
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => handleRemove(index)}>删除</button>
              )}
            </div>
            <div className="col-span-12 text-xs opacity-70 -mt-1">{getYearMonth(rc.month)}</div>
          </div>
        ))}
      </div>
      <div className="mt-2">
        <button type="button" className="btn btn-link btn-xs" onClick={handleAdd}>+ 添加变更点</button>
      </div>
    </div>
  );
}
