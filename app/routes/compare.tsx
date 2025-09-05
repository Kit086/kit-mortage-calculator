import React, { useMemo } from "react";
import { useScenario } from "../context/scenario";
import { useNavigate } from "react-router";
import CashflowChart from "../components/CashflowChart";

export const meta = () => [{ title: "方案对比 - 房贷情景实验室" }];

function formatCurrency(num: number) {
  if (!isFinite(num)) return "¥0.00";
  return `¥${(num || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}

export default function ComparePage() {
  const {
    scenarios,
    removeFromCompare,
    renameScenario,
    cloneScenario,
    selectedMonth,
    setSelectedMonth,
    detailedViewMode,
    setDetailedViewMode,
    baselineId,
    setBaselineId,
  } = useScenario();
  const navigate = useNavigate();

  const visibleScenarios = useMemo(() => scenarios.filter((s) => s.visible), [scenarios]);
  const baseline = useMemo(() => {
    const b = visibleScenarios.find((s) => s.id === baselineId);
    return b ?? visibleScenarios[0];
  }, [visibleScenarios, baselineId]);
  const orderedVisible = useMemo(() => {
    if (!baseline) return visibleScenarios;
    const rest = visibleScenarios.filter((s) => s.id !== baseline.id);
    return [baseline, ...rest];
  }, [visibleScenarios, baseline]);
  const maxMonths = orderedVisible.length > 0 ? Math.max(...orderedVisible.map((s) => s.result.schedule.length)) : 360;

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
    <main className="container mx-auto p-4 max-w-[100rem]">
      <h1 className="text-2xl font-bold mb-4">方案对比</h1>

      {visibleScenarios.length === 0 ? (
        <div className="alert">
          <span>对比列表为空，请先到“输入参数”页面添加方案，或前往“方案管理”从本地缓存选择需要对比的方案。</span>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Top controls */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="join">
              <span className="join-item btn btn-ghost btn-sm no-pointer-events">基准方案</span>
              <select
                className="select select-sm select-bordered join-item"
                value={baseline?.id ?? ''}
                onChange={(e) => setBaselineId(parseInt(e.target.value))}
              >
                {visibleScenarios.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <button className="btn btn-sm" onClick={() => navigate('/manage')}>前往方案管理</button>
          </div>

          <div className="flex flex-wrap gap-2">
            {orderedVisible.map((s) => (
              <div key={s.id} className="badge badge-lg gap-2 border" style={{ borderColor: s.color }}>
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: s.color }} />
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
                <button className="btn btn-ghost btn-xs" onClick={() => removeFromCompare(s.id)}>移除对比</button>
                <button className={`btn btn-ghost btn-xs ${baseline && baseline.id === s.id ? 'btn-disabled' : ''}`} onClick={() => setBaselineId(s.id)}>设为基准</button>
              </div>
            ))}
          </div>

          {/* A. 输入参数对比 */}
          <div className="collapse collapse-arrow border">
            <input type="checkbox" defaultChecked />
            <div className="collapse-title text-lg font-semibold">A. 输入参数对比</div>
            <div className="collapse-content">
              <div className="flex items-center justify-center w-full">
                <div className="overflow-auto max-h-104 max-w-[calc(100vw-4rem)] lg:max-w-[92rem]">
                  <table className="table table-sm table-pin-rows table-pin-cols">
                    <thead>
                      <tr>
                        <th>参数</th>
                        {orderedVisible.map((s) => (
                          <td key={s.id} style={{ color: s.color }}>{s.name}{baseline && s.id === baseline.id ? '（基准）' : ''}</td>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <th>房款总额</th>
                        {orderedVisible.map((s) => {
                          const v = s.inputs.totalHousePrice;
                          const bv = baseline ? baseline.inputs.totalHousePrice : v;
                          const diff = v - bv;
                          const changed = baseline && s.id !== baseline.id && !approxEqual(v, bv);
                          return (
                            <td key={s.id} className={changed ? 'font-bold underline' : ''}>
                              {formatCurrency(v)} {baseline && s.id !== baseline.id && diff !== 0 && (
                                <span className="ml-1 text-xs">{diffFmt(diff)}</span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                      <tr>
                        <th>首付金额</th>
                        {orderedVisible.map((s) => {
                          const v = s.inputs.downPayment;
                          const bv = baseline ? baseline.inputs.downPayment : v;
                          const diff = v - bv;
                          const changed = baseline && s.id !== baseline.id && !approxEqual(v, bv);
                          return (
                            <td key={s.id} className={changed ? 'font-bold underline' : ''}>
                              {formatCurrency(v)} {baseline && s.id !== baseline.id && diff !== 0 && (
                                <span className="ml-1 text-xs">{diffFmt(diff)}</span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                      <tr>
                        <th>贷款总额</th>
                        {orderedVisible.map((s) => {
                          const v = s.inputs.totalLoanAmount || (s.inputs.commercialLoanAmount + s.inputs.providentLoanAmount);
                          const bv = baseline ? (baseline.inputs.totalLoanAmount || (baseline.inputs.commercialLoanAmount + baseline.inputs.providentLoanAmount)) : v;
                          const diff = v - bv;
                          const changed = baseline && s.id !== baseline.id && !approxEqual(v, bv);
                          return (
                            <td key={s.id} className={changed ? 'font-bold underline' : ''}>
                              {formatCurrency(v)} {baseline && s.id !== baseline.id && diff !== 0 && (
                                <span className="ml-1 text-xs">{diffFmt(diff)}</span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                      <tr>
                        <th>按揭年数</th>
                        {orderedVisible.map((s) => {
                          const v = s.inputs.loanTermYears;
                          const bv = baseline ? baseline.inputs.loanTermYears : v;
                          const changed = baseline && s.id !== baseline.id && v !== bv;
                          return (
                            <td key={s.id} className={changed ? 'font-bold underline' : ''}>{v} 年（{v * 12} 期）</td>
                          );
                        })}
                      </tr>
                      <tr>
                        <th>贷款类型</th>
                        {orderedVisible.map((s) => {
                          const loanTypeLabels = {
                            'commercial': '商业贷款',
                            'provident': '公积金贷款',
                            'combined': '组合贷款'
                          };
                          const label = loanTypeLabels[s.inputs.loanType as keyof typeof loanTypeLabels] || s.inputs.loanType;
                          const blabel = baseline ? loanTypeLabels[baseline.inputs.loanType as keyof typeof loanTypeLabels] || baseline.inputs.loanType : label;
                          const changed = baseline && s.id !== baseline.id && label !== blabel;
                          return (
                            <td key={s.id} className={changed ? 'font-bold underline' : ''}>{label}</td>
                          );
                        })}
                      </tr>
                      <tr>
                        <th>商贷利率</th>
                        {orderedVisible.map((s) => {
                          const renderArr = (sc: typeof s) => sc.inputs.commercialRateChanges.map((c, i, arr) => {
                            const totalMonths = sc.inputs.loanTermYears * 12;
                            const startMonth = c.month;
                            const endMonth = (i + 1 < arr.length) ? arr[i + 1].month - 1 : totalMonths;
                            return `第${startMonth} - ${endMonth}期 (${getYearMonthString(startMonth)}起): ${c.rate}%`;
                          });
                          const arr = (s.inputs.loanType === 'commercial' || s.inputs.loanType === 'combined') ? renderArr(s) : [];
                          const barr = baseline ? renderArr(baseline) : arr;
                          const str = arr.join("\n");
                          const bstr = barr.join("\n");
                          const changed = baseline && s.id !== baseline.id && str !== bstr;
                          return (
                            <td key={s.id} className={changed ? 'font-bold underline' : ''}>
                              {arr.map((line, i) => (
                                <div key={i} className="whitespace-normal">{line}</div>
                              ))}
                            </td>
                          );
                        })}
                      </tr>
                      <tr>
                        <th>公积金利率</th>
                        {orderedVisible.map((s) => {
                          const renderArr = (sc: typeof s) => sc.inputs.providentRateChanges.map((c, i, arr) => {
                            const totalMonths = sc.inputs.loanTermYears * 12;
                            const startMonth = c.month;
                            const endMonth = (i + 1 < arr.length) ? arr[i + 1].month - 1 : totalMonths;
                            return `第${startMonth} - ${endMonth}期 (${getYearMonthString(startMonth)}起): ${c.rate}%`;
                          });
                          const arr = (s.inputs.loanType === 'provident' || s.inputs.loanType === 'combined') ? renderArr(s) : [];
                          const barr = baseline ? renderArr(baseline) : arr;
                          const str = arr.join("\n");
                          const bstr = barr.join("\n");
                          const changed = baseline && s.id !== baseline.id && str !== bstr;
                          return (
                            <td key={s.id} className={changed ? 'font-bold underline' : ''}>
                              {arr.map((line, i) => (
                                <div key={i} className="whitespace-normal">{line}</div>
                              ))}
                            </td>
                          );
                        })}
                      </tr>
                      <tr>
                        <th>还款方式</th>
                        {orderedVisible.map((s) => {
                          const label = s.inputs.repaymentMethod === 'equal_principal' ? '等额本金' : '等额本息';
                          const blabel = baseline ? (baseline.inputs.repaymentMethod === 'equal_principal' ? '等额本金' : '等额本息') : label;
                          const changed = baseline && s.id !== baseline.id && label !== blabel;
                          return (
                            <td key={s.id} className={changed ? 'font-bold underline' : ''}>{label}</td>
                          );
                        })}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          {/* B. 核心结果对比 */}
          <div className="collapse collapse-arrow border">
            <input type="checkbox" defaultChecked />
            <div className="collapse-title text-lg font-semibold">B. 核心结果对比</div>
            <div className="collapse-content">
              <div className="flex items-center justify-center w-full">
                <div className="overflow-auto max-h-96 max-w-[calc(100vw-4rem)] lg:max-w-[92rem]">
                  <table className="table table-sm table-pin-rows table-pin-cols">
                    <thead>
                      <tr>
                        <th>结果</th>
                        {orderedVisible.map((s) => (
                          <td key={s.id} style={{ color: s.color }}>{s.name}{baseline && s.id === baseline.id ? '（基准）' : ''}</td>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <th>总利息支出</th>
                        {orderedVisible.map((s) => {
                          const v = s.result.summary.totalInterest;
                          const bv = baseline ? baseline.result.summary.totalInterest : v;
                          const diff = v - bv;
                          return (
                            <td key={s.id}>
                              {formatCurrency(v)}{baseline && s.id !== baseline.id && (
                                <span className={`ml-2 text-xs ${diff < 0 ? 'text-success' : diff > 0 ? 'text-error' : ''}`}>{diffFmt(diff)}</span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                      <tr>
                        <th>还款总额</th>
                        {orderedVisible.map((s) => {
                          const v = s.result.summary.totalRepayment;
                          const bv = baseline ? baseline.result.summary.totalRepayment : v;
                          const diff = v - bv;
                          return (
                            <td key={s.id}>
                              {formatCurrency(v)}{baseline && s.id !== baseline.id && (
                                <span className={`ml-2 text-xs ${diff < 0 ? 'text-success' : diff > 0 ? 'text-error' : ''}`}>{diffFmt(diff)}</span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                      <tr>
                        <th>首月月供</th>
                        {orderedVisible.map((s) => {
                          const v = s.result.summary.firstMonthPayment;
                          const bv = baseline ? baseline.result.summary.firstMonthPayment : v;
                          const diff = v - bv;
                          return (
                            <td key={s.id}>
                              {formatCurrency(v)}{baseline && s.id !== baseline.id && (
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
          </div>

          {/* C. 全周期现金流图表 */}
          <div className="collapse collapse-arrow border">
            <input type="checkbox" defaultChecked />
            <div className="collapse-title text-lg font-semibold">C. 全周期现金流图表</div>
            <div className="collapse-content">
              <CashflowChart scenarios={orderedVisible} />
            </div>
          </div>

          {/* D. 逐月精细对比 */}
          <div className="collapse collapse-arrow border">
            <input type="checkbox" defaultChecked />
            <div className="collapse-title text-lg font-semibold">D. 逐月精细对比</div>
            <div className="collapse-content space-y-4">
              <div className="sticky top-2 z-10 bg-base-100/90 backdrop-blur flex flex-col items-start gap-2 p-2 rounded">
                <div className="join pb-4">
                  <button className={`btn join-item ${detailedViewMode === 'byMonth' ? 'btn-primary' : ''}`} onClick={() => setDetailedViewMode('byMonth')}>按期对比</button>
                  <button className={`btn join-item ${detailedViewMode === 'fullTable' ? 'btn-primary' : ''}`} onClick={() => setDetailedViewMode('fullTable')}>完整表格</button>
                </div>
                {detailedViewMode === 'byMonth' && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm whitespace-nowrap">选择期数: {selectedMonth}</span>
                    <input
                      type="range"
                      min={1}
                      max={maxMonths}
                      value={selectedMonth}
                      onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                      className="range range-xs w-56 sm:w-72 md:w-96"
                    />
                  </div>
                )}
              </div>

              <div className="flex items-center justify-center w-full">
                {detailedViewMode === 'byMonth' ? (
                  <div className="overflow-auto max-h-96 max-w-[calc(100vw-4rem)] lg:max-w-[92rem]">
                    <table className="table table-sm table-pin-rows table-pin-cols">
                      <thead>
                        <tr>
                          <th>指标 (第 {selectedMonth} 期)</th>
                          {visibleScenarios.map((s) => (
                            <td key={s.id} title={s.name}>
                              <span className="inline-block w-3 h-3 rounded-full" style={{ backgroundColor: s.color }} />
                            </td>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {(['totalPayment', 'principal', 'interest', 'remainingPrincipal', 'remainingInterest'] as const).map((key) => (
                          <tr key={key}>
                            <th>
                              {{
                                totalPayment: '月供总额',
                                principal: '偿还本金',
                                interest: '偿还利息',
                                remainingPrincipal: '剩余本金',
                                remainingInterest: '剩余利息',
                              }[key]}
                            </th>
                            {visibleScenarios.map((s) => {
                              const row = s.result.schedule[selectedMonth - 1];
                              const v = row ? (row as any)[key] : 0;
                              const bRow = baseline?.result.schedule[selectedMonth - 1];
                              const bv = bRow ? (bRow as any)[key] : 0;
                              const diff = v - bv;
                              return (
                                <td key={s.id}>
                                  {formatCurrency(v)}{baseline && s.id !== baseline.id && (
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
                  <div className="overflow-auto max-h-96 max-w-[calc(100vw-4rem)] lg:max-w-[92rem] border rounded">
                    <table className="table table-xs table-pin-rows table-pin-cols">
                      <thead>
                        <tr>
                          <th>期数</th>
                          {orderedVisible.map((s) => (
                            <React.Fragment key={s.id}>
                              <td style={{ color: s.color }}>月供</td>
                              <td style={{ color: s.color }}>本金</td>
                              <td style={{ color: s.color }}>利息</td>
                              <td style={{ color: s.color }}>剩余本金</td>
                              <td style={{ color: s.color }}>剩余利息</td>
                            </React.Fragment>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {Array.from({ length: maxMonths }, (_, i) => i + 1).map((m) => (
                          <tr key={m}>
                            <th className="font-semibold">{m}</th>
                            {orderedVisible.map((s) => {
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
        </div>
      )}
    </main>
  );
}
