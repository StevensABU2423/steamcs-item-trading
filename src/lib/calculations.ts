import type {
  AdvancedFilters,
  DemandIntent,
  MarketItem,
  RiskLevel,
  ScoreBreakdown,
  ScoreWeights,
  ScoredMarketItem,
  TargetMode,
  WeightModel,
} from "../types";

export const defaultWeightModels: Record<
  Exclude<WeightModel, "custom">,
  ScoreWeights
> = {
  conservative: {
    returnScore: 10,
    liquidityScore: 30,
    stabilityScore: 25,
    spreadScore: 20,
    feeScore: 15,
  },
  balanced: {
    returnScore: 30,
    liquidityScore: 25,
    stabilityScore: 15,
    spreadScore: 15,
    feeScore: 15,
  },
  aggressive: {
    returnScore: 50,
    liquidityScore: 15,
    stabilityScore: 5,
    spreadScore: 15,
    feeScore: 15,
  },
};

export const weightLabels: Record<keyof ScoreWeights, string> = {
  returnScore: "收益",
  liquidityScore: "流动性",
  stabilityScore: "稳定性",
  spreadScore: "价差健康",
  feeScore: "手续费健康",
};

export function createEmptyFilters(): AdvancedFilters {
  return {
    minPrice: null,
    maxPrice: null,
    minVolume24h: null,
    maxVolume24h: null,
    minSteamDiscount: null,
    maxSteamDiscount: null,
    minCashoutRate: null,
    maxCashoutRate: null,
    itemTypes: [],
    exteriors: [],
    weaponTypes: [],
    variantKinds: [],
    riskLevels: [],
  };
}

export function calculateCashoutValue(
  steamBalance: number,
  discountRate: number,
  platformFeeRate: number,
) {
  const grossValue = steamBalance * discountRate;
  const netValue = grossValue * (1 - platformFeeRate);
  const lossRate = steamBalance > 0 ? 1 - netValue / steamBalance : 0;

  return {
    grossValue,
    netValue,
    lossRate,
  };
}

export function calculateSteamTopUpValue(
  budget: number,
  buyPrice: number,
  steamSellPrice: number,
  steamFeeRate: number,
) {
  const itemCount = buyPrice > 0 ? Math.floor(budget / buyPrice) : 0;
  const totalCost = itemCount * buyPrice;
  const steamBalance = itemCount * steamSellPrice * (1 - steamFeeRate);
  const multiplier = totalCost > 0 ? steamBalance / totalCost : 0;

  return {
    itemCount,
    totalCost,
    steamBalance,
    multiplier,
  };
}

export function getBestBuyPrice(item: MarketItem) {
  return Math.min(...item.platformQuotes.map((quote) => quote.buyPrice));
}

export function getBestCashoutPrice(item: MarketItem) {
  return Math.max(...item.platformQuotes.map((quote) => quote.cashoutPrice));
}

export function getBestBuyPlatform(item: MarketItem) {
  return [...item.platformQuotes].sort((a, b) => a.buyPrice - b.buyPrice)[0];
}

export function getBestCashoutPlatform(item: MarketItem) {
  return [...item.platformQuotes].sort(
    (a, b) => b.cashoutPrice - a.cashoutPrice,
  )[0];
}

export function getItemTopUpMultiplier(item: MarketItem) {
  return item.steamExpectedNetPrice / getBestBuyPrice(item);
}

export function getItemCashoutRate(item: MarketItem) {
  return getBestCashoutPrice(item) / item.steamLowestSellOrder;
}

export function getItemSteamDiscount(item: MarketItem) {
  const bestBuyPrice = getBestBuyPrice(item);

  if (item.steamExpectedNetPrice <= 0) return 0;

  return bestBuyPrice / item.steamExpectedNetPrice;
}

export function getTopUpPlatformAnalysis(item: MarketItem) {
  return item.platformQuotes.map((quote) => {
    const netSteamBalance = item.steamExpectedNetPrice;
    const netProfit = netSteamBalance - quote.buyPrice;
    const multiplier = netSteamBalance / quote.buyPrice;
    const equivalentDiscount = quote.buyPrice / netSteamBalance;

    return {
      platform: quote.platform,
      buyPrice: quote.buyPrice,
      netSteamBalance,
      netProfit,
      multiplier,
      equivalentDiscount,
    };
  });
}

export function getCashoutPlatformAnalysis(item: MarketItem) {
  return item.platformQuotes.map((quote) => {
    const steamCost = item.steamLowestSellOrder;
    const cashoutValue = quote.cashoutPrice;
    const loss = steamCost - cashoutValue;
    const cashoutRate = cashoutValue / steamCost;

    return {
      platform: quote.platform,
      steamCost,
      cashoutValue,
      loss,
      cashoutRate,
    };
  });
}

export function getRiskScore(riskLevel: RiskLevel) {
  if (riskLevel === "低") return 1;
  if (riskLevel === "中") return 2;
  return 3;
}

export function getWeightTotal(weights: ScoreWeights) {
  return Object.values(weights).reduce((total, value) => total + value, 0);
}

export function normalizeWeights(weights: ScoreWeights): ScoreWeights {
  const total = getWeightTotal(weights);

  if (total <= 0) {
    return defaultWeightModels.balanced;
  }

  return Object.fromEntries(
    Object.entries(weights).map(([key, value]) => [key, (value / total) * 100]),
  ) as ScoreWeights;
}

export function scoreItems(
  items: MarketItem[],
  targetMode: TargetMode,
  weights: ScoreWeights,
  _budget: number,
): ScoredMarketItem[] {
  const normalizedWeights = normalizeWeights(weights);

  return items.map((item) => {
    const topUpMultiplier = getItemTopUpMultiplier(item);
    const cashoutRate = getItemCashoutRate(item);
    const scoreBreakdown = calculateScoreBreakdown(
      item,
      targetMode,
      normalizedWeights,
    );

    return {
      ...item,
      topUpMultiplier,
      cashoutRate,
      scoreBreakdown,
    };
  });
}

export function applyAdvancedFilters(
  items: ScoredMarketItem[],
  filters: AdvancedFilters,
) {
  return items.filter((item) => {
    const price = getBestBuyPrice(item);
    const steamDiscount = getItemSteamDiscount(item);
    const hasExterior =
      filters.exteriors.length === 0 ||
      item.variantGroups.some((group) =>
        group.variants.some((variant) => filters.exteriors.includes(variant.exterior)),
      );
    const hasVariantKind =
      filters.variantKinds.length === 0 ||
      item.variantGroups.some((group) => filters.variantKinds.includes(group.kind));

    if (filters.minPrice !== null && price < filters.minPrice) return false;
    if (filters.maxPrice !== null && price > filters.maxPrice) return false;
    if (filters.minVolume24h !== null && item.volume24h < filters.minVolume24h) return false;
    if (filters.maxVolume24h !== null && item.volume24h > filters.maxVolume24h) return false;
    if (filters.minSteamDiscount !== null && steamDiscount < filters.minSteamDiscount) return false;
    if (filters.maxSteamDiscount !== null && steamDiscount > filters.maxSteamDiscount) return false;
    if (filters.minCashoutRate !== null && item.cashoutRate < filters.minCashoutRate) return false;
    if (filters.maxCashoutRate !== null && item.cashoutRate > filters.maxCashoutRate) return false;
    if (filters.itemTypes.length > 0 && !filters.itemTypes.includes(item.itemType)) return false;
    if (filters.weaponTypes.length > 0 && !filters.weaponTypes.includes(item.weaponType)) return false;
    if (filters.riskLevels.length > 0 && !filters.riskLevels.includes(item.riskLevel)) return false;
    if (!hasExterior || !hasVariantKind) return false;

    return true;
  });
}

export function parseDemandQuery(query: string): DemandIntent {
  const normalized = query.trim();
  const summary: string[] = [];
  const budgetMax = readNumber(
    normalized,
    /(?:成本|预算|价格)(?:在)?\s*([0-9]+(?:\.[0-9]+)?)\s*(?:块|元)(?:以内|以下|之内|内)/,
  );
  const budgetMin = readNumber(
    normalized,
    /(?:成本|预算|价格)(?:在)?\s*([0-9]+(?:\.[0-9]+)?)\s*(?:块|元)(?:以上|起|及以上)/,
  );
  const minVolume24h = readNumber(
    normalized,
    /(?:交易量|成交量)(?:每天|每日|日)?\s*([0-9]+(?:\.[0-9]+)?)\s*(?:以上|起|及以上)/,
  );
  const maxVolume24h = readNumber(
    normalized,
    /(?:交易量|成交量)(?:每天|每日|日)?\s*([0-9]+(?:\.[0-9]+)?)\s*(?:以内|以下|之内|内)/,
  );
  const discountRange =
    normalized.match(/([0-9]+(?:\.[0-9]+)?)\s*折\s*(?:到|至|\-|~)\s*([0-9]+(?:\.[0-9]+)?)\s*折/) ??
    normalized.match(/(?:折扣|Steam折扣)(?:在)?\s*([0-9]+(?:\.[0-9]+)?)\s*(?:到|至|\-|~)\s*([0-9]+(?:\.[0-9]+)?)/);
  const steamDiscountMin = discountRange
    ? Math.min(Number(discountRange[1]), Number(discountRange[2])) / 10
    : null;
  const steamDiscountMax = discountRange
    ? Math.max(Number(discountRange[1]), Number(discountRange[2])) / 10
    : null;
  const itemTypes = getIntentItemTypes(normalized);
  const speedPreference = normalized.includes("快速") || normalized.includes("快出")
    ? "quick"
    : normalized.includes("稳定") || normalized.includes("稳") || normalized.includes("保守")
      ? "balanced"
      : normalized.includes("翻倍") || normalized.includes("高倍") || normalized.includes("倍率") || normalized.includes("高收益")
        ? "yield"
        : null;

  if (budgetMax !== null) summary.push(`成本不高于 ${budgetMax} 元`);
  if (budgetMin !== null) summary.push(`成本不低于 ${budgetMin} 元`);
  if (minVolume24h !== null) summary.push(`日成交至少 ${minVolume24h} 件`);
  if (maxVolume24h !== null) summary.push(`日成交不高于 ${maxVolume24h} 件`);
  if (steamDiscountMin !== null && steamDiscountMax !== null) {
    summary.push(`等效 Steam 充值约 ${Math.round(steamDiscountMin * 10)} 折到 ${Math.round(steamDiscountMax * 10)} 折`);
  }
  if (itemTypes.length > 0) summary.push(`限定类型：${itemTypes.join(" / ")}`);
  if (speedPreference === "quick") summary.push("偏向更快成交");
  if (speedPreference === "balanced") summary.push("偏向更稳");
  if (speedPreference === "yield") summary.push("偏向更高倍数");

  return {
    query: normalized,
    budgetMin,
    budgetMax,
    minVolume24h,
    maxVolume24h,
    steamDiscountMin,
    steamDiscountMax,
    itemTypes,
    speedPreference,
    summary,
  };
}

export function getDemandResultItems(
  items: ScoredMarketItem[],
  intent: DemandIntent,
) {
  if (!intent.query) return items.slice(0, 50);

  return items
    .filter((item) => matchesDemandIntent(item, intent))
    .sort((a, b) => getDemandScore(b, intent) - getDemandScore(a, intent))
    .slice(0, 50);
}

function calculateScoreBreakdown(
  item: MarketItem,
  targetMode: TargetMode,
  weights: ScoreWeights,
): ScoreBreakdown {
  const returnScore =
    targetMode === "topup"
      ? clamp((getItemTopUpMultiplier(item) - 1) * 105)
      : clamp(getItemCashoutRate(item) * 100);
  const liquidityScore = getLiquidityScore(item);
  const stabilityScore = clamp(100 - item.volatility7d * 360);
  const spreadScore = clamp(100 - item.buySellSpreadRate * 260);
  const feeScore = clamp(100 - item.feeImpactRate * 240);

  const weightedScore =
    (returnScore * weights.returnScore +
      liquidityScore * weights.liquidityScore +
      stabilityScore * weights.stabilityScore +
      spreadScore * weights.spreadScore +
      feeScore * weights.feeScore) /
    100;

  return {
    returnScore,
    liquidityScore,
    stabilityScore,
    spreadScore,
    feeScore,
    overallScore: clamp(weightedScore),
  };
}

function getLiquidityScore(item: MarketItem) {
  const volumeScore = clamp(
    item.volume24h * 0.5 + item.volume7d * 0.14 + item.volume30d * 0.025,
  );
  const timePenalty =
    item.estimatedTimeToSell === "24 小时内"
      ? 0
      : item.estimatedTimeToSell === "1 到 3 天"
        ? 12
        : item.estimatedTimeToSell === "3 到 7 天"
          ? 26
          : 42;

  return clamp(volumeScore - timePenalty);
}

function clamp(value: number) {
  return Math.max(0, Math.min(100, value));
}

function matchesDemandIntent(item: ScoredMarketItem, intent: DemandIntent) {
  const bestBuyPrice = getBestBuyPrice(item);
  const steamDiscount = getItemSteamDiscount(item);

  if (intent.budgetMin !== null && bestBuyPrice < intent.budgetMin) return false;
  if (intent.budgetMax !== null && bestBuyPrice > intent.budgetMax) return false;
  if (intent.minVolume24h !== null && item.volume24h < intent.minVolume24h) return false;
  if (intent.maxVolume24h !== null && item.volume24h > intent.maxVolume24h) return false;
  if (intent.steamDiscountMin !== null && steamDiscount < intent.steamDiscountMin) return false;
  if (intent.steamDiscountMax !== null && steamDiscount > intent.steamDiscountMax) return false;
  if (intent.itemTypes.length > 0 && !intent.itemTypes.includes(item.itemType)) return false;

  return true;
}

function getDemandScore(item: ScoredMarketItem, intent: DemandIntent) {
  let score = item.scoreBreakdown.overallScore;

  if (intent.speedPreference === "quick") {
    score += item.estimatedTimeToSell === "24 小时内" ? 20 : item.estimatedTimeToSell === "1 到 3 天" ? 8 : -8;
  }

  if (intent.speedPreference === "balanced") {
    score += (100 - item.volatility7d * 200) * 0.15;
  }

  if (intent.speedPreference === "yield") {
    score += item.topUpMultiplier * 18;
  }

  if (intent.budgetMax !== null) {
    score += Math.max(0, intent.budgetMax - getBestBuyPrice(item)) * 0.12;
  }

  return score;
}

function getIntentItemTypes(query: string) {
  const map = [
    { keyword: "枪皮", value: "枪皮" },
    { keyword: "刀", value: "刀具" },
    { keyword: "手套", value: "手套" },
    { keyword: "箱", value: "箱子" },
    { keyword: "贴纸", value: "贴纸" },
  ];

  return map
    .filter((entry) => query.includes(entry.keyword))
    .map((entry) => entry.value);
}

function readNumber(text: string, pattern: RegExp) {
  const match = text.match(pattern);
  return match ? Number(match[1]) : null;
}

export function formatCurrency(value: number) {
  return `¥${value.toFixed(2)}`;
}

export function formatPercent(value: number) {
  return `${(value * 100).toFixed(1)}%`;
}

export function formatScore(value: number) {
  return value.toFixed(0);
}

export function formatMultiplier(value: number) {
  return `${value.toFixed(2)}x`;
}
