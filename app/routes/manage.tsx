import React, { useMemo, useRef, useState } from "react";
import { useScenario } from "../context/scenario";

export const meta = () => [{ title: "方案管理 - 房贷情景实验室" }];

function download(filename: string, content: string) {
  const blob = new Blob([content], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function ManagePage() {
  const { scenarios, renameScenario, setNote, deleteScenario, toggleVisibility, replaceScenarios } = useScenario();
  const [selected, setSelected] = useState<Record<number, boolean>>({});
  const [importMode, setImportMode] = useState<"append" | "replace">("append");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const sorted = useMemo(() => [...scenarios].sort((a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0)), [scenarios]);
  const selectedIds = useMemo(() => Object.entries(selected).filter(([, v]) => v).map(([k]) => Number(k)), [selected]);
  const allChecked = sorted.length > 0 && selectedIds.length === sorted.length;
  const anyChecked = selectedIds.length > 0;

  const exportData = (ids?: number[]) => {
    const list = ids && ids.length > 0 ? scenarios.filter((s) => ids.includes(s.id)) : scenarios;
    const json = JSON.stringify(list, null, 2);
    const name = ids && ids.length === 1 ? `scenario-${ids[0]}.json` : ids && ids.length > 1 ? `scenarios-selected.json` : `scenarios-all.json`;
    download(name, json);
  };

  const handleImportFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    try {
      const text = await files[0].text();
      const data = JSON.parse(text);
      const arr = Array.isArray(data) ? data : [data];
      // sanitize
      const ok = arr.filter((s) => s && typeof s === 'object' && typeof s.id === 'number' && s.inputs && s.result);
      const normalized = ok.map((s) => ({
        ...s,
        // 新导入的方案默认不加入对比列表
        visible: false,
        createdAt: typeof s.createdAt === 'number' ? s.createdAt : Date.now(),
      }));
      if (importMode === 'replace') {
        replaceScenarios(normalized);
      } else {
        // append (avoid id conflicts by remapping conflicting ids)
        const existingIds = new Set(scenarios.map((s) => s.id));
        const remapped = normalized.map((s) => existingIds.has(s.id) ? { ...s, id: Date.now() + Math.floor(Math.random() * 1e6) } : s);
        replaceScenarios([...scenarios, ...remapped]);
      }
      alert("导入完成");
    } catch (e: any) {
      alert("导入失败: " + (e?.message || "未知错误"));
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <main className="container mx-auto p-4 space-y-4">
      <h1 className="text-2xl font-bold">方案管理</h1>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="join">
          <button className="btn btn-sm join-item" onClick={() => exportData()}>导出全部</button>
          <button className="btn btn-sm join-item" disabled={!anyChecked} onClick={() => exportData(selectedIds)}>导出已选</button>
        </div>
        <div className="divider divider-horizontal" />
        <div className="join">
          <span className="btn btn-ghost btn-sm no-pointer-events join-item">导入模式</span>
          <select className="select select-sm select-bordered join-item" value={importMode} onChange={(e) => setImportMode(e.target.value as any)}>
            <option value="append">追加</option>
            <option value="replace">覆盖</option>
          </select>
          <input ref={fileInputRef} type="file" accept="application/json" className="file-input file-input-sm join-item" onChange={(e) => handleImportFiles(e.target.files)} />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="table table-sm">
          <thead>
            <tr>
              <th>
                <input
                  type="checkbox"
                  className="checkbox checkbox-sm"
                  checked={allChecked}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    const next: Record<number, boolean> = {};
                    sorted.forEach((s) => (next[s.id] = checked));
                    setSelected(next);
                  }}
                />
              </th>
              <th>名称</th>
              <th>创建时间</th>
              <th>备注</th>
              <th>加入对比列表</th>
              <th className="text-right">操作</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((s) => (
              <tr key={s.id}>
                <td>
                  <input
                    type="checkbox"
                    className="checkbox checkbox-sm"
                    checked={!!selected[s.id]}
                    onChange={(e) => setSelected((prev) => ({ ...prev, [s.id]: e.target.checked }))}
                  />
                </td>
                <td>
                  <input
                    className="input input-ghost input-sm w-40"
                    defaultValue={s.name}
                    onBlur={(e) => renameScenario(s.id, e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') (e.currentTarget as HTMLInputElement).blur();
                    }}
                  />
                </td>
                <td>{new Date(s.createdAt).toLocaleString()}</td>
                <td>
                  <input
                    className="input input-bordered input-sm w-64"
                    value={s.note || ''}
                    placeholder="添加备注..."
                    onChange={(e) => setNote(s.id, e.target.value)}
                  />
                </td>
                <td>
                  <input type="checkbox" className="toggle toggle-sm" checked={s.visible} onChange={() => toggleVisibility(s.id)} />
                </td>
                <td className="text-right">
                  <div className="join">
                    <button className="btn btn-ghost btn-xs join-item" onClick={() => download(`scenario-${s.id}.json`, JSON.stringify(s, null, 2))}>导出</button>
                    <button className="btn btn-error btn-xs join-item" onClick={() => deleteScenario(s.id)}>删除</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
