import React from "react";
import { useScenario } from "../context/scenario";
import { useNavigate } from "react-router";
import CashflowChart from "../components/CashflowChart";

export const meta = () => [{ title: "查看结果 - 房贷情景实验室" }];

function formatCurrency(num: number) {
  if (!isFinite(num)) return "¥0.00";
  return `¥${(num || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}

export default function ResultPage() {
  const {
    scenarios,
    toggleVisibility,
    deleteScenario,
    renameScenario,
    cloneScenario,
    selectedMonth,
    setSelectedMonth,
    detailedViewMode,
    setDetailedViewMode,
  } = useScenario();
  const navigate = useNavigate();

  const maxMonths = scenarios.length > 0 ? Math.max(...scenarios.map((s) => s.result.schedule.length)) : 360;

  const baseline = scenarios[0];
  const others = scenarios.slice(1);

  const getYearMonthString = (startMonth: number) => {
    const today = new Date();
    const futureDate = new Date(today.getFullYear(), today.getMonth() + startMonth - 1, 1);
    const year = futureDate.getFullYear();
    const month = futureDate.getMonth() + 1;
    return `${year}年${month}月`;
  };

  const approxEqual = (a: number, b: number, tol = 1e-6) => Math.abs(a - b) <= tol;
  const diffFmt = (v: number) => (v === 0 ? "" : `(${v > 0 ? "+" : "-"}${formatCurrency(Math.abs(v)).replace("¥", "¥")})`);

  return (
    <main className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">查看结果</h1>

      {scenarios.length === 0 ? (
        <div className="alert">
          <span>仪表盘为空，请先到“输入参数”页面生成基准方案。</span>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap gap-2">
            {scenarios.map((s) => (
              <div key={s.id} className="badge badge-lg gap-2 border" style={{ borderColor: s.color }}>
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: s.color }} />
                <input
                  type="checkbox"
                  className="checkbox checkbox-xs"
                  checked={s.visible}
                  onChange={() => toggleVisibility(s.id)}
                />
                <input
                  className="input input-ghost input-xs w-32"
                  defaultValue={s.name}
                  onBlur={(e) => renameScenario(s.id, e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.currentTarget.blur();
                    }
                  }}
                  style={{ color: s.color }}
                />
                <button
                  className="btn btn-ghost btn-xs"
                  onClick={() => { cloneScenario(s); navigate('/input'); }}
                >克隆</button>
                <button className="btn btn-ghost btn-xs" onClick={() => deleteScenario(s.id)}>删除</button>
              </div>
            ))}
          </div>

          {/* A. 输入参数对比 */}
          <div className="collapse collapse-arrow border">
            <input type="checkbox" defaultChecked />
            <div className="collapse-title text-lg font-semibold">A. 输入参数对比</div>
            <div className="collapse-content">
              <div className="overflow-x-auto">
                <table className="table table-sm table-pin-rows table-pin-cols">
                  <thead>
                    <tr>
                      <th>参数</th>
                      {scenarios.map((s) => (
                        <th key={s.id} style={{ color: s.color }}>{s.name}{baseline && s.id === baseline.id ? '（基准）' : ''}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>贷款总额</td>
                      {scenarios.map((s, idx) => {
                        const v = s.inputs.totalLoanAmount || (s.inputs.commercialLoanAmount + s.inputs.providentLoanAmount);
                        const bv = baseline ? (baseline.inputs.totalLoanAmount || (baseline.inputs.commercialLoanAmount + baseline.inputs.providentLoanAmount)) : v;
                        const diff = v - bv;
                        const changed = idx !== 0 && !approxEqual(v, bv);
                        return (
                          <td key={s.id} className={changed ? 'bg-yellow-50' : ''}>
                            {formatCurrency(v)} {idx !== 0 && diff !== 0 && (
                              <span className={`ml-1 text-xs ${diff < 0 ? 'text-success' : 'text-error'}`}>{diffFmt(diff)}</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                    <tr>
                      <td>按揭年数</td>
                      {scenarios.map((s, idx) => {
                        const v = s.inputs.loanTermYears;
                        const bv = baseline ? baseline.inputs.loanTermYears : v;
                        const changed = idx !== 0 && v !== bv;
                        return (
                          <td key={s.id} className={changed ? 'bg-yellow-50' : ''}>{v} 年（{v * 12} 期）</td>
                        );
                      })}
                    </tr>
                    <tr>
                      <td>商贷利率</td>
                      {scenarios.map((s, idx) => {
                        const renderArr = (sc: typeof s) => sc.inputs.commercialRateChanges.map((c, i, arr) => {
                          const totalMonths = sc.inputs.loanTermYears * 12;
                          const startMonth = c.month;
                          const endMonth = (i + 1 < arr.length) ? arr[i + 1].month - 1 : totalMonths;
                          return `第${startMonth} - ${endMonth}期 (${getYearMonthString(startMonth)}起): ${c.rate}%`;
                        });
                        const arr = renderArr(s);
                        const barr = baseline ? renderArr(baseline) : arr;
                        const str = arr.join("\n");
                        const bstr = barr.join("\n");
                        const changed = idx !== 0 && str !== bstr;
                        return (
                          <td key={s.id} className={changed ? 'bg-yellow-50' : ''}>
                            {arr.map((line, i) => (
                              <div key={i} className="whitespace-normal">{line}</div>
                            ))}
                          </td>
                        );
                      })}
                    </tr>
                    <tr>
                      <td>公积金利率</td>
                      {scenarios.map((s, idx) => {
                        const renderArr = (sc: typeof s) => sc.inputs.providentRateChanges.map((c, i, arr) => {
                          const totalMonths = sc.inputs.loanTermYears * 12;
                          const startMonth = c.month;
                          const endMonth = (i + 1 < arr.length) ? arr[i + 1].month - 1 : totalMonths;
                          return `第${startMonth} - ${endMonth}期 (${getYearMonthString(startMonth)}起): ${c.rate}%`;
                        });
                        const arr = renderArr(s);
                        const barr = baseline ? renderArr(baseline) : arr;
                        const str = arr.join("\n");
                        const bstr = barr.join("\n");
                        const changed = idx !== 0 && str !== bstr;
                        return (
                          <td key={s.id} className={changed ? 'bg-yellow-50' : ''}>
                            {arr.map((line, i) => (
                              <div key={i} className="whitespace-normal">{line}</div>
                            ))}
                          </td>
                        );
                      })}
                    </tr>
                    <tr>
                      <td>还款方式</td>
                      {scenarios.map((s, idx) => {
                        const label = s.inputs.repaymentMethod === 'equal_principal' ? '等额本金' : '等额本息';
                        const blabel = baseline ? (baseline.inputs.repaymentMethod === 'equal_principal' ? '等额本金' : '等额本息') : label;
                        const changed = idx !== 0 && label !== blabel;
                        return (
                          <td key={s.id} className={changed ? 'bg-yellow-50' : ''}>{label}</td>
                        );
                      })}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* B. 核心结果对比 */}
          <div className="collapse collapse-arrow border">
            <input type="checkbox" defaultChecked />
            <div className="collapse-title text-lg font-semibold">B. 核心结果对比</div>
            <div className="collapse-content">
              <div className="overflow-x-auto">
                <table className="table table-sm table-pin-rows table-pin-cols">
                  <thead>
                    <tr>
                      <th>结果</th>
                      {scenarios.map((s) => (
                        <th key={s.id} style={{ color: s.color }}>{s.name}{baseline && s.id === baseline.id ? '（基准）' : ''}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>总利息支出</td>
                      {scenarios.map((s, idx) => {
                        const v = s.result.summary.totalInterest;
                        const bv = baseline ? baseline.result.summary.totalInterest : v;
                        const diff = v - bv;
                        return (
                          <td key={s.id}>
                            {formatCurrency(v)}{idx !== 0 && (
                              <span className={`ml-2 text-xs ${diff < 0 ? 'text-success' : diff > 0 ? 'text-error' : ''}`}>{diffFmt(diff)}</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                    <tr>
                      <td>还款总额</td>
                      {scenarios.map((s, idx) => {
                        const v = s.result.summary.totalRepayment;
                        const bv = baseline ? baseline.result.summary.totalRepayment : v;
                        const diff = v - bv;
                        return (
                          <td key={s.id}>
                            {formatCurrency(v)}{idx !== 0 && (
                              <span className={`ml-2 text-xs ${diff < 0 ? 'text-success' : diff > 0 ? 'text-error' : ''}`}>{diffFmt(diff)}</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                    <tr>
                      <td>首月月供</td>
                      {scenarios.map((s, idx) => {
                        const v = s.result.summary.firstMonthPayment;
                        const bv = baseline ? baseline.result.summary.firstMonthPayment : v;
                        const diff = v - bv;
                        return (
                          <td key={s.id}>
                            {formatCurrency(v)}{idx !== 0 && (
                              <span className={`ml-2 text-xs ${diff < 0 ? 'text-success' : diff > 0 ? 'text-error' : ''}`}>{diffFmt(diff)}</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* C. 全周期现金流图表 */}
          <div className="collapse collapse-arrow border">
            <input type="checkbox" defaultChecked />
            <div className="collapse-title text-lg font-semibold">C. 全周期现金流图表</div>
            <div className="collapse-content">
              <CashflowChart scenarios={scenarios} />
            </div>
          </div>

          {/* D. 逐月精细对比 */}
          <div className="collapse collapse-arrow border">
            <input type="checkbox" defaultChecked />
            <div className="collapse-title text-lg font-semibold">D. 逐月精细对比</div>
            <div className="collapse-content space-y-4">
              <div className="sticky top-2 z-10 bg-base-100/90 backdrop-blur flex items-center justify-between gap-4 flex-wrap p-1 rounded">
                {detailedViewMode === 'byMonth' ? (
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-sm whitespace-nowrap">选择期数: {selectedMonth}</span>
                    <input
                      type="range"
                      min={1}
                      max={maxMonths}
                      value={selectedMonth}
                      onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                      className="range range-xs"
                    />
                  </div>
                ) : <div />}
                <div className="join whitespace-nowrap shrink-0">
                  <button className={`btn join-item ${detailedViewMode === 'byMonth' ? 'btn-primary' : ''}`} onClick={() => setDetailedViewMode('byMonth')}>按期对比</button>
                  <button className={`btn join-item ${detailedViewMode === 'fullTable' ? 'btn-primary' : ''}`} onClick={() => setDetailedViewMode('fullTable')}>完整表格</button>
                </div>
              </div>

              {detailedViewMode === 'byMonth' ? (
                <div className="overflow-x-auto">
                  <table className="table table-sm table-pin-rows table-pin-cols">
                    <thead>
                      <tr>
                        <th>指标 (第 {selectedMonth} 期)</th>
                        {scenarios.map((s) => (
                          <th key={s.id} title={s.name}>
                            <span className="inline-block w-3 h-3 rounded-full" style={{ backgroundColor: s.color }} />
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {(['totalPayment','principal','interest','remainingPrincipal','remainingInterest'] as const).map((key) => (
                        <tr key={key}>
                          <td>
                            {{
                              totalPayment: '月供总额',
                              principal: '偿还本金',
                              interest: '偿还利息',
                              remainingPrincipal: '剩余本金',
                              remainingInterest: '剩余利息',
                            }[key]}
                          </td>
                          {scenarios.map((s, idx) => {
                            const row = s.result.schedule[selectedMonth - 1];
                            const v = row ? (row as any)[key] : 0;
                            const bRow = baseline?.result.schedule[selectedMonth - 1];
                            const bv = bRow ? (bRow as any)[key] : 0;
                            const diff = v - bv;
                            return (
                              <td key={s.id}>
                                {formatCurrency(v)}{idx !== 0 && (
                                  <span className={`ml-2 text-xs ${diff < 0 ? 'text-success' : diff > 0 ? 'text-error' : ''}`}>{diffFmt(diff)}</span>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="overflow-auto max-h-96 border rounded">
                  <table className="table table-xs table-pin-rows table-pin-cols">
                    <thead>
                      <tr>
                        <th>期数</th>
                        {scenarios.map((s) => (
                          <React.Fragment key={s.id}>
                            <th style={{ color: s.color }}>月供</th>
                            <th style={{ color: s.color }}>本金</th>
                            <th style={{ color: s.color }}>利息</th>
                            <th style={{ color: s.color }}>剩余本金</th>
                            <th style={{ color: s.color }}>剩余利息</th>
                          </React.Fragment>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {Array.from({ length: maxMonths }, (_, i) => i + 1).map((m) => (
                        <tr key={m}>
                          <td className="font-semibold">{m}</td>
                          {scenarios.map((s) => {
                            const row = s.result.schedule[m - 1];
                            return (
                              <React.Fragment key={s.id}>
                                <td>{(row?.totalPayment ?? 0).toFixed(2)}</td>
                                <td>{(row?.principal ?? 0).toFixed(2)}</td>
                                <td>{(row?.interest ?? 0).toFixed(2)}</td>
                                <td>{(row?.remainingPrincipal ?? 0).toFixed(2)}</td>
                                <td>{(row?.remainingInterest ?? 0).toFixed(2)}</td>
                              </React.Fragment>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
