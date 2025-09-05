import React from "react";
import { useScenario } from "../context/scenario";
import { useNavigate } from "react-router";
import InputField from "../components/InputField";
import RadioGroup from "../components/RadioGroup";
import RateChanger from "../components/RateChanger";

export const meta = () => [{ title: "输入参数 - 房贷情景实验室" }];

export default function InputPage() {
  const { inputs, updateInputs, addScenario, scenarios } = useScenario();
  const navigate = useNavigate();

  const validateInputs = () => {
    const issues = [];
    
    if (inputs.totalHousePrice <= 0) {
      issues.push('房款总额 <= 0');
    }
    
    if (inputs.downPayment < 0) {
      issues.push('首付金额 < 0');
    }
    
    if (inputs.loanTermYears <= 0) {
      issues.push('按揭年数 <= 0');
    }
    
    if ((inputs.loanType === 'commercial' || inputs.loanType === 'combined') && inputs.commercialLoanAmount <= 0) {
      issues.push('商业贷款金额 <= 0');
    }
    
    if ((inputs.loanType === 'provident' || inputs.loanType === 'combined') && inputs.providentLoanAmount <= 0) {
      issues.push('公积金贷款金额 <= 0');
    }

    if (inputs.commercialLoanAmount + inputs.providentLoanAmount > inputs.totalHousePrice - inputs.downPayment) {
      issues.push('贷款总额 > 房款总额 - 首付金额');
    }
    
    if ((inputs.loanType === 'commercial' || inputs.loanType === 'combined') && inputs.commercialRateChanges.some(c => c.rate <= 0)) {
      issues.push('商业贷款利率 <= 0');
    }
    
    if ((inputs.loanType === 'provident' || inputs.loanType === 'combined') && inputs.providentRateChanges.some(c => c.rate <= 0)) {
      issues.push('公积金贷款利率 <= 0');
    }
    
    return issues;
  };

  return (
    <main className="container mx-auto p-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-4">输入参数</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-4">
          <InputField label="房款总额" value={inputs.totalHousePrice} onChange={(v) => updateInputs({ totalHousePrice: v as number })} />
          <div className="hidden md:block" />

          <InputField label="首付金额" value={inputs.downPayment} onChange={(v) => updateInputs({ downPayment: v as number })} />
          <div className="hidden md:block" />

          <div className="form-control">
            <fieldset className="fieldset gap-1 md:gap-2">
              <legend className="fieldset-legend mb-1 md:mb-2 text-sm md:text-base">按揭年数</legend>
              <select
                className="select"
                value={inputs.loanTermYears}
                onChange={(e) => updateInputs({ loanTermYears: parseInt(e.target.value) })}
              >
                {Array.from({ length: 30 }, (_, i) => i + 1).map((y) => (
                  <option key={y} value={y}>{y} 年（{y * 12} 期）</option>
                ))}
              </select>
            </fieldset>
          </div>
          <div className="hidden md:block" />

          <RadioGroup
            label="贷款类型"
            name="loanType"
            options={[
              { value: 'commercial', label: '商业贷款' },
              { value: 'provident', label: '公积金贷款' },
              { value: 'combined', label: '组合贷款' },
            ]}
            selected={inputs.loanType}
            onChange={(val) => updateInputs({ loanType: val as any })}
          />
          <div className="hidden md:block" />

          {(inputs.loanType === 'commercial' || inputs.loanType === 'combined') && (
            <InputField label="商业贷款金额" value={inputs.commercialLoanAmount} onChange={(v) => updateInputs({ commercialLoanAmount: v as number, _lastEdited: 'commercial' })} />
          )}

          {(inputs.loanType === 'provident' || inputs.loanType === 'combined') && (
            <InputField label="公积金贷款金额" value={inputs.providentLoanAmount} onChange={(v) => updateInputs({ providentLoanAmount: v as number, _lastEdited: 'provident' })} />
          )}

          {(inputs.loanType === 'commercial' || inputs.loanType === 'combined') && (
            <div className="md:col-span-2">
              <RateChanger
                label="商业贷款利率（分段）"
                rateChanges={inputs.commercialRateChanges}
                onChange={(c) => updateInputs({ commercialRateChanges: c })}
                loanTermYears={inputs.loanTermYears}
              />
            </div>
          )}

          {(inputs.loanType === 'provident' || inputs.loanType === 'combined') && (
            <div className="md:col-span-2">
              <RateChanger
                label="公积金贷款利率（分段）"
                rateChanges={inputs.providentRateChanges}
                onChange={(c) => updateInputs({ providentRateChanges: c })}
                loanTermYears={inputs.loanTermYears}
              />
            </div>
          )}

          <div className="form-control">
            <fieldset className="fieldset gap-1 md:gap-2">
              <legend className="fieldset-legend mb-1 md:mb-2 text-sm md:text-base">还款方式</legend>
              <div className="join">
                <button
                  className={`btn join-item ${inputs.repaymentMethod === 'equal_principal_interest' ? 'btn-primary' : ''}`}
                  onClick={() => updateInputs({ repaymentMethod: 'equal_principal_interest' })}
                >等额本息</button>
                <button
                  className={`btn join-item ${inputs.repaymentMethod === 'equal_principal' ? 'btn-primary' : ''}`}
                  onClick={() => updateInputs({ repaymentMethod: 'equal_principal' })}
                >等额本金</button>
              </div>
            </fieldset>
          </div>
        </div>

        <div className="mt-6">
          <button
            className="btn btn-primary w-full"
            onClick={() => {
              const issues = validateInputs();
              if (issues.length > 0) {
                const message = '发现以下问题：\n' + issues.join('\n') + '\n\n确定要继续提交吗？';
                if (!confirm(message)) {
                  return;
                }
              }
              addScenario();
              navigate('/compare');
            }}
          >
            {scenarios.length === 0 ? '生成基准方案' : '+添加对比方案'}
          </button>
        </div>
      </div>
    </main>
  );
}
