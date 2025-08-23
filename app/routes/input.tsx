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

  return (
    <main className="container mx-auto p-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-4">输入参数</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InputField label="房款总额" value={inputs.totalHousePrice} onChange={(v) => updateInputs({ totalHousePrice: v as number })} />
          <br />

          <InputField label="首付金额" value={inputs.downPayment} onChange={(v) => updateInputs({ downPayment: v as number })} />
          <br />

          {/* <div className="form-control md:col-span-2">
            <label className="label"><span className="label-text">按揭年数</span></label>
            <select
              className="select select-bordered"
              value={inputs.loanTermYears}
              onChange={(e) => updateInputs({ loanTermYears: parseInt(e.target.value) })}
            >
              {Array.from({ length: 30 }, (_, i) => i + 1).map((y) => (
                <option key={y} value={y}>{y} 年（{y * 12} 期）</option>
              ))}
            </select>
          </div> */}

          <div className="form-control">
            <fieldset className="fieldset">
              <legend className="fieldset-legend">按揭年数</legend>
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
          <br />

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
          <br />

          {(inputs.loanType === 'commercial' || inputs.loanType === 'combined') && (
            <InputField label="商业贷款金额" value={inputs.commercialLoanAmount} onChange={(v) => updateInputs({ commercialLoanAmount: v as number })} />
          )}

          {(inputs.loanType === 'provident' || inputs.loanType === 'combined') && (
            <InputField label="公积金贷款金额" value={inputs.providentLoanAmount} onChange={(v) => updateInputs({ providentLoanAmount: v as number })} />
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
            <fieldset className="fieldset">
              <legend className="fieldset-legend">还款方式</legend>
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
            onClick={() => { addScenario(); navigate('/compare'); }}
          >
            {scenarios.length === 0 ? '生成基准方案' : '+添加对比方案'}
          </button>
        </div>
      </div>
    </main>
  );
}
