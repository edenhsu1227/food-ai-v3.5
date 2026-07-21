"use client";

import { useMemo, useState } from "react";
import {
  calculateIngredientCost,
  detectUnitIssue,
  householdUnits,
  HouseholdUnit,
  suggestUnits
} from "@/lib/cost";

type RecipeRow = { id: number; name: string; quantity: number; unit: HouseholdUnit };

export default function CostDemo() {
  const [name, setName] = useState("高麗菜");
  const [stockQty, setStockQty] = useState(1);
  const [stockUnit, setStockUnit] = useState<HouseholdUnit>("顆");
  const [price, setPrice] = useState(80);
  const [rows, setRows] = useState<RecipeRow[]>([
    { id: 1, name: "高麗菜", quantity: 2, unit: "顆" },
    { id: 2, name: "水", quantity: 800, unit: "毫升" }
  ]);
  const [editingId, setEditingId] = useState<number | null>(1);

  const active = rows.find(row => row.id === editingId) ?? rows[0];
  const result = useMemo(() => active ? calculateIngredientCost(
    { id: "demo", name, quantity: stockQty, unit: stockUnit, totalPrice: price },
    { itemId: "demo", quantity: active.quantity, unit: active.unit }
  ) : null, [active, name, stockQty, stockUnit, price]);

  const updateRow = (id: number, patch: Partial<RecipeRow>) => {
    setRows(current => current.map(row => row.id === id ? { ...row, ...patch } : row));
  };

  const autoFix = (row: RecipeRow) => {
    const issue = detectUnitIssue(row.name, row.quantity, row.unit);
    if (issue.correctedUnit) updateRow(row.id, { unit: issue.correctedUnit });
  };

  return (
    <section className="card">
      <div className="section-title">
        <div>
          <span className="eyebrow">單位與成本引擎</span>
          <h2>完整單位、可修改食譜、自動偵錯</h2>
        </div>
        <span className="badge">異常成本會阻擋</span>
      </div>

      <div className="grid two">
        <div className="panel">
          <h3>庫存購入資料</h3>
          <label>食材名稱<input value={name} onChange={e => setName(e.target.value)} /></label>
          <div className="field-row">
            <label>購入數量<input type="number" min="0" step="0.01" value={stockQty} onChange={e => setStockQty(Number(e.target.value))} /></label>
            <label>購入單位<select value={stockUnit} onChange={e => setStockUnit(e.target.value as HouseholdUnit)}>{householdUnits.map(u => <option key={u}>{u}</option>)}</select></label>
          </div>
          <label>購入總價（元）<input type="number" min="0" value={price} onChange={e => setPrice(Number(e.target.value))} /></label>
          <div className="hint-box">常用建議：{suggestUnits(name).join("、")}</div>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <h3>食譜食材</h3>
            <button type="button" onClick={() => setRows(r => [...r, { id: Date.now(), name: "新食材", quantity: 1, unit: "份" }])}>＋新增</button>
          </div>

          <div className="recipe-list">
            {rows.map(row => {
              const issue = detectUnitIssue(row.name, row.quantity, row.unit);
              const editing = editingId === row.id;
              return (
                <div className={`recipe-row ${editing ? "active" : ""}`} key={row.id}>
                  {editing ? (
                    <>
                      <input aria-label="食材名稱" value={row.name} onChange={e => updateRow(row.id, { name: e.target.value })} />
                      <input aria-label="使用數量" type="number" min="0" step="0.01" value={row.quantity} onChange={e => updateRow(row.id, { quantity: Number(e.target.value) })} />
                      <select aria-label="使用單位" value={row.unit} onChange={e => updateRow(row.id, { unit: e.target.value as HouseholdUnit })}>{householdUnits.map(u => <option key={u}>{u}</option>)}</select>
                    </>
                  ) : (
                    <div className="recipe-summary"><strong>{row.name}</strong><span>{row.quantity} {row.unit}</span></div>
                  )}
                  <div className="row-actions">
                    <button type="button" onClick={() => setEditingId(editing ? null : row.id)}>{editing ? "完成" : "修改"}</button>
                    {issue.correctedUnit && <button className="fix" type="button" onClick={() => autoFix(row)}>自動修正為 {issue.correctedUnit}</button>}
                    <button className="text-danger" type="button" onClick={() => setRows(r => r.filter(x => x.id !== row.id))}>刪除</button>
                  </div>
                  {issue.warnings.length > 0 && <p className="warning compact">⚠ {issue.warnings.join(" ")}</p>}
                </div>
              );
            })}
          </div>

          {active && result && (
            <div className="result">
              <span>目前選取：{active.name} {active.quantity} {active.unit}</span>
              <strong>{result.error ? "已停止計算" : `NT$ ${result.cost.toLocaleString("zh-TW")}`}</strong>
              {result.shortage > 0 && <p className="danger">庫存不足：缺少約 {result.shortage} {result.shortageUnit}</p>}
              {result.error && <p className="danger">{result.error}</p>}
              {result.warning && <p className="warning">{result.warning}</p>}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
