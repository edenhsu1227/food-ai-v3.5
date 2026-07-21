export type HouseholdUnit =
  | "顆" | "半顆" | "1/4顆" | "瓣" | "根" | "把" | "片" | "塊" | "條" | "朵"
  | "包" | "半包" | "盒" | "半盒" | "袋" | "瓶" | "罐" | "杯" | "碗" | "份"
  | "茶匙" | "大匙" | "毫升" | "公升" | "公克" | "公斤"
  | "少許" | "適量";

export type InventoryItem = {
  id: string;
  name: string;
  quantity: number;
  unit: HouseholdUnit;
  totalPrice: number;
};

export type RecipeUse = {
  itemId: string;
  quantity: number;
  unit: HouseholdUnit;
};

export type CostResult = {
  cost: number;
  shortage: number;
  shortageUnit: string;
  warning: string;
  error: string;
  correctedUnit?: HouseholdUnit;
  confidence?: "高" | "中" | "低";
};

export const householdUnits: HouseholdUnit[] = [
  "顆", "半顆", "1/4顆", "瓣", "根", "把", "片", "塊", "條", "朵",
  "包", "半包", "盒", "半盒", "袋", "瓶", "罐", "杯", "碗", "份",
  "茶匙", "大匙", "毫升", "公升", "公克", "公斤", "少許", "適量"
];

const unitMeta: Record<HouseholdUnit, { group: string; factor: number }> = {
  顆: { group: "顆", factor: 1 }, 半顆: { group: "顆", factor: 0.5 }, "1/4顆": { group: "顆", factor: 0.25 },
  瓣: { group: "瓣", factor: 1 }, 根: { group: "根", factor: 1 }, 把: { group: "把", factor: 1 },
  片: { group: "片", factor: 1 }, 塊: { group: "塊", factor: 1 }, 條: { group: "條", factor: 1 }, 朵: { group: "朵", factor: 1 },
  包: { group: "包", factor: 1 }, 半包: { group: "包", factor: 0.5 }, 盒: { group: "盒", factor: 1 }, 半盒: { group: "盒", factor: 0.5 },
  袋: { group: "袋", factor: 1 }, 瓶: { group: "瓶", factor: 1 }, 罐: { group: "罐", factor: 1 }, 杯: { group: "杯", factor: 1 }, 碗: { group: "碗", factor: 1 }, 份: { group: "份", factor: 1 },
  茶匙: { group: "容量", factor: 5 }, 大匙: { group: "容量", factor: 15 }, 毫升: { group: "容量", factor: 1 }, 公升: { group: "容量", factor: 1000 },
  公克: { group: "重量", factor: 1 }, 公斤: { group: "重量", factor: 1000 },
  少許: { group: "模糊", factor: 0 }, 適量: { group: "模糊", factor: 0 }
};

const ingredientHints: Array<{ match: RegExp; units: HouseholdUnit[] }> = [
  { match: /高麗菜|白菜|南瓜|洋蔥|蘋果|番茄|檸檬|蛋/, units: ["顆", "半顆", "1/4顆", "公克", "公斤"] },
  { match: /蒜/, units: ["瓣", "顆", "公克"] },
  { match: /蔥|芹菜|蘆筍/, units: ["根", "把", "公克"] },
  { match: /肉|魚|蝦|麵粉|米|糖|鹽/, units: ["公克", "公斤", "包", "盒"] },
  { match: /牛奶|水|高湯|醬油|醋|油|酒/, units: ["毫升", "公升", "杯", "大匙", "茶匙", "瓶"] },
  { match: /豆腐/, units: ["盒", "塊", "公克"] },
  { match: /菇/, units: ["朵", "包", "公克"] }
];

export function suggestUnits(name: string): HouseholdUnit[] {
  return ingredientHints.find(rule => rule.match.test(name))?.units ?? ["份", "包", "盒", "公克"];
}

export function detectUnitIssue(name: string, quantity: number, unit: HouseholdUnit) {
  const suggested = suggestUnits(name);
  const warnings: string[] = [];
  let correctedUnit: HouseholdUnit | undefined;
  let confidence: CostResult["confidence"] = "低";

  if (!Number.isFinite(quantity) || quantity <= 0) warnings.push("數量必須大於 0。");
  if (quantity > 10000) warnings.push("數量異常偏大，可能把價格或重量填錯欄位。");
  if ((unit === "公斤" || unit === "公升") && quantity > 100) warnings.push(`「${quantity} ${unit}」異常偏大，請確認是否應為公克或毫升。`);
  if ((unit === "顆" || unit === "包" || unit === "盒") && !Number.isInteger(quantity) && quantity !== 0.5 && quantity !== 0.25) warnings.push("生活單位出現不常見小數，請確認數量。");

  if (!suggested.includes(unit) && unit !== "少許" && unit !== "適量") {
    correctedUnit = suggested[0];
    confidence = "中";
    warnings.push(`「${name}」常用單位通常是 ${suggested.join("、")}，目前的「${unit}」可能不合適。`);
  }

  return { warnings, correctedUnit, confidence, suggested };
}

export function calculateIngredientCost(item: InventoryItem, use: RecipeUse): CostResult {
  const empty: CostResult = { cost: 0, shortage: 0, shortageUnit: "", warning: "", error: "" };

  if (use.unit === "少許" || use.unit === "適量") {
    return { ...empty, warning: "模糊用量不精準扣庫存，成本暫以 0 元計。" };
  }

  if (![item.quantity, item.totalPrice, use.quantity].every(Number.isFinite)) {
    return { ...empty, error: "數量或價格不是有效數字，已停止計算。" };
  }
  if (item.quantity <= 0 || use.quantity <= 0 || item.totalPrice < 0) {
    return { ...empty, error: "數量必須大於 0，價格不可小於 0。" };
  }

  const inventory = unitMeta[item.unit];
  const recipe = unitMeta[use.unit];
  if (inventory.group !== recipe.group) {
    const detection = detectUnitIssue(item.name, use.quantity, use.unit);
    return {
      ...empty,
      error: `無法換算：庫存是「${item.unit}」，食譜是「${use.unit}」。`,
      warning: detection.warnings.join(" "),
      correctedUnit: detection.correctedUnit,
      confidence: detection.confidence
    };
  }

  const inventoryBaseQty = item.quantity * inventory.factor;
  const recipeBaseQty = use.quantity * recipe.factor;
  const unitCost = item.totalPrice / inventoryBaseQty;
  const rawCost = unitCost * recipeBaseQty;
  const shortage = Math.max(0, recipeBaseQty - inventoryBaseQty);

  if (![inventoryBaseQty, recipeBaseQty, unitCost, rawCost].every(Number.isFinite)) {
    return { ...empty, error: "計算結果無效，已停止計算。" };
  }

  const suspiciousRatio = rawCost > Math.max(item.totalPrice * 50, 5000);
  if (rawCost < 0 || rawCost > 100000 || suspiciousRatio) {
    return {
      ...empty,
      shortage,
      shortageUnit: inventory.group,
      error: "偵測到異常成本，已阻止儲存。請檢查價格、數量與單位。"
    };
  }

  return {
    ...empty,
    cost: Math.round(rawCost),
    shortage,
    shortageUnit: inventory.group,
    warning: rawCost > 1000 ? "成本偏高，請再次確認資料。" : ""
  };
}
