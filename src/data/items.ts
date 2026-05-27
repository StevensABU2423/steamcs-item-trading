import type {
  ActivityLevel,
  DataFreshnessLevel,
  EstimatedTimeToSell,
  ExteriorCondition,
  ItemVariantGroup,
  ItemVariant,
  MarketItem,
  PlatformQuote,
  RiskLevel,
  TrendRange,
} from "../types";

type SeedItem = {
  id: string;
  name: string;
  englishName: string;
  itemType: string;
  weaponType: string;
  exterior: string;
  priceBand: "低价" | "中价" | "高价";
  baseBuy: number;
  steamSell: number;
  volume24h: number;
  volume7d: number;
  volume30d: number;
  estimatedTimeToSell: EstimatedTimeToSell;
  spread: number;
  volatility7d: number;
  freshness: DataFreshnessLevel;
  riskLevel: RiskLevel;
  activity: ActivityLevel;
  tags: string[];
};

const platformBias = {
  UU: { buy: 0.98, cashout: 1.01, volume: 1.2 },
  BUFF: { buy: 1, cashout: 1.03, volume: 1.35 },
  C5: { buy: 1.03, cashout: 1, volume: 0.9 },
  ECO: { buy: 0.96, cashout: 0.98, volume: 0.75 },
  IGXE: { buy: 1.02, cashout: 1.02, volume: 1 },
} as const;

const exteriorOrder: ExteriorCondition[] = [
  "崭新出厂",
  "略有磨损",
  "久经沙场",
  "破损不堪",
];

const exteriorPriceMultipliers: Record<ExteriorCondition, number> = {
  崭新出厂: 1.72,
  略有磨损: 1.16,
  久经沙场: 0.82,
  破损不堪: 0.62,
  无磨损: 1,
};

const kindPriceMultipliers: Record<ItemVariant["kind"], number> = {
  普通: 1,
  StatTrak: 1.42,
  纪念品: 1.85,
};

const itemVisuals: Record<string, { accent: string; steamImageUrl?: string }> = {
  "ak-redline-ft": { accent: "#b6423c" },
  "usp-ticket-hell": { accent: "#d37a33" },
  "awp-atheris-mw": { accent: "#5aa35e" },
  "m4a1-s-nightmare-ft": { accent: "#5967c9" },
  "glock-vogue-mw": { accent: "#d05e93" },
  "deagle-printstream-ft": { accent: "#d7d2c8" },
  "ak-asiimov-ft": { accent: "#d67537" },
  "awp-neo-noir-ft": { accent: "#b24ac5" },
  "ak-empress-ft": { accent: "#c98d43" },
  "m4a4-temukau-ft": { accent: "#cc4669" },
  "knife-high-risk-demo": { accent: "#d9a75c" },
  "glove-sport-omega-ft": { accent: "#d7b54d" },
  "bayonet-doppler-fn": { accent: "#7a63d7" },
  "ak-slate-ft": { accent: "#4b4c4f" },
  "m4a1-s-decimator-ft": { accent: "#d23d7a" },
  "awp-wildfire-ft": { accent: "#df5b32" },
  "case-recoil": { accent: "#8b9fb6" },
  "case-dreams": { accent: "#915fc6" },
  "sticker-contenders": { accent: "#5eaee2" },
  "sticker-holo-risk": { accent: "#d35ed0" },
};

const seedItems: SeedItem[] = [
  ["ak-redline-ft", "AK-47 | 红线 略有磨损", "AK-47 | Redline FT", "枪皮", "AK-47", "略有磨损", "中价", 78, 126, 42, 315, 1280, "24 小时内", 0.11, 0.08, "较新", "中", "高", ["高成交", "经典皮肤"]],
  ["usp-ticket-hell", "USP-S | 通往地狱 门票 久经沙场", "USP-S | Ticket to Hell WW", "枪皮", "USP-S", "久经沙场", "低价", 12, 20, 95, 740, 2900, "24 小时内", 0.08, 0.05, "较新", "低", "高", ["新手适合", "低价"]],
  ["awp-atheris-mw", "AWP | 巨虫传说 略有磨损", "AWP | Atheris MW", "枪皮", "AWP", "略有磨损", "低价", 29, 45, 70, 488, 1800, "24 小时内", 0.09, 0.07, "可参考", "低", "高", ["AWP", "高成交"]],
  ["m4a1-s-nightmare-ft", "M4A1-S | 噩梦 久经沙场", "M4A1-S | Nightmare FT", "枪皮", "M4A1-S", "久经沙场", "中价", 55, 89, 50, 350, 1320, "1 到 3 天", 0.12, 0.09, "较新", "中", "高", ["主战枪", "均衡"]],
  ["glock-vogue-mw", "格洛克 18 | 时尚 略有磨损", "Glock-18 | Vogue MW", "枪皮", "Glock-18", "略有磨损", "低价", 18, 29, 40, 260, 980, "1 到 3 天", 0.1, 0.08, "可参考", "低", "中", ["低价", "手枪"]],
  ["deagle-printstream-ft", "沙漠之鹰 | 印花集 久经沙场", "Desert Eagle | Printstream FT", "枪皮", "Desert Eagle", "久经沙场", "中价", 245, 385, 20, 150, 610, "1 到 3 天", 0.14, 0.1, "较新", "中", "中", ["热门", "中高价"]],
  ["ak-asiimov-ft", "AK-47 | 二西莫夫 久经沙场", "AK-47 | Asiimov FT", "枪皮", "AK-47", "久经沙场", "中价", 218, 350, 24, 165, 650, "1 到 3 天", 0.13, 0.11, "可参考", "中", "中", ["热门", "波动"]],
  ["awp-neo-noir-ft", "AWP | 黑色魅影 久经沙场", "AWP | Neo-Noir FT", "枪皮", "AWP", "久经沙场", "中价", 155, 238, 27, 190, 770, "1 到 3 天", 0.12, 0.09, "较新", "中", "中", ["AWP", "均衡"]],
  ["ak-empress-ft", "AK-47 | 皇后 久经沙场", "AK-47 | The Empress FT", "枪皮", "AK-47", "久经沙场", "中价", 190, 300, 18, 135, 530, "1 到 3 天", 0.15, 0.12, "可参考", "中", "中", ["热门", "价差"]],
  ["m4a4-temukau-ft", "M4A4 | 龍王 久经沙场", "M4A4 | Temukau FT", "枪皮", "M4A4", "久经沙场", "中价", 86, 142, 32, 220, 870, "1 到 3 天", 0.13, 0.11, "较新", "中", "中", ["主战枪", "新皮肤"]],
  ["knife-high-risk-demo", "爪子刀 | 渐变之色 略有磨损", "Karambit | Fade MW", "刀具", "Knife", "略有磨损", "高价", 9800, 16800, 1, 9, 35, "7 天以上", 0.24, 0.19, "需谨慎", "高", "低", ["高价", "高波动"]],
  ["glove-sport-omega-ft", "运动手套 | 欧米伽 久经沙场", "Sport Gloves | Omega FT", "手套", "Gloves", "久经沙场", "高价", 4200, 6900, 2, 18, 68, "7 天以上", 0.22, 0.17, "需谨慎", "高", "低", ["高价", "低流动性"]],
  ["bayonet-doppler-fn", "刺刀 | 多普勒 崭新出厂", "Bayonet | Doppler FN", "刀具", "Knife", "崭新出厂", "高价", 3600, 5850, 3, 25, 95, "3 到 7 天", 0.2, 0.15, "可参考", "高", "低", ["刀具", "高倍数"]],
  ["ak-slate-ft", "AK-47 | 深板岩 久经沙场", "AK-47 | Slate FT", "枪皮", "AK-47", "久经沙场", "低价", 24, 36, 125, 900, 3500, "24 小时内", 0.07, 0.04, "较新", "低", "高", ["新手适合", "高成交"]],
  ["m4a1-s-decimator-ft", "M4A1-S | 毁灭者 久经沙场", "M4A1-S | Decimator FT", "枪皮", "M4A1-S", "久经沙场", "中价", 70, 112, 35, 250, 980, "1 到 3 天", 0.12, 0.09, "可参考", "中", "中", ["主战枪", "均衡"]],
  ["awp-wildfire-ft", "AWP | 野火 久经沙场", "AWP | Wildfire FT", "枪皮", "AWP", "久经沙场", "中价", 285, 450, 15, 112, 440, "3 到 7 天", 0.16, 0.13, "可参考", "中", "中", ["AWP", "中高价"]],
  ["case-recoil", "反冲武器箱", "Recoil Case", "箱子", "Case", "无磨损", "低价", 2.8, 4.1, 420, 3100, 11800, "24 小时内", 0.06, 0.06, "较新", "低", "高", ["箱子", "高成交"]],
  ["case-dreams", "梦魇武器箱", "Dreams & Nightmares Case", "箱子", "Case", "无磨损", "低价", 4.6, 6.9, 360, 2700, 9900, "24 小时内", 0.07, 0.07, "较新", "低", "高", ["箱子", "高成交"]],
  ["sticker-contenders", "贴纸 | 挑战者", "Sticker | Contenders", "贴纸", "Sticker", "无磨损", "低价", 1.6, 2.8, 180, 1300, 5200, "24 小时内", 0.1, 0.12, "可参考", "中", "高", ["贴纸", "低价"]],
  ["sticker-holo-risk", "全息贴纸 | 示例高波动", "Sticker | Holo Risk Demo", "贴纸", "Sticker", "无磨损", "中价", 110, 210, 4, 36, 115, "3 到 7 天", 0.28, 0.25, "需谨慎", "高", "低", ["贴纸", "高波动"]],
].map(([id, name, englishName, itemType, weaponType, exterior, priceBand, baseBuy, steamSell, volume24h, volume7d, volume30d, estimatedTimeToSell, spread, volatility7d, freshness, riskLevel, activity, tags]) => ({
  id,
  name,
  englishName,
  itemType,
  weaponType,
  exterior,
  priceBand,
  baseBuy,
  steamSell,
  volume24h,
  volume7d,
  volume30d,
  estimatedTimeToSell,
  spread,
  volatility7d,
  freshness,
  riskLevel,
  activity,
  tags,
})) as SeedItem[];

function createPlatformQuotes(baseBuy: number, volume7d: number): PlatformQuote[] {
  return Object.entries(platformBias).map(([platform, bias]) => ({
    platform: platform as PlatformQuote["platform"],
    buyPrice: round(baseBuy * bias.buy),
    cashoutPrice: round(baseBuy * (1.12 - Math.min(baseBuy / 20000, 0.08)) * bias.cashout),
    volume7d: Math.max(1, Math.round(volume7d * bias.volume)),
  }));
}

function createTrend(
  basePrice: number,
  volatility: number,
  volume7d: number,
): Record<TrendRange, ItemVariant["trend"][TrendRange]> {
  return {
    hour: createTrendPoints("时", 12, basePrice, volatility * 0.32, volume7d / 7),
    day: createTrendPoints("日", 14, basePrice, volatility * 0.55, volume7d),
    week: createTrendPoints("周", 12, basePrice, volatility * 0.9, volume7d * 3.8),
    month: createTrendPoints("月", 12, basePrice, volatility * 1.35, volume7d * 12),
  };
}

function createTrendPoints(
  unit: string,
  count: number,
  basePrice: number,
  volatility: number,
  baseVolume: number,
) {
  return Array.from({ length: count }, (_, index) => {
    const wave = Math.sin(index * 0.85) * volatility;
    const drift = (index - count / 2) * volatility * 0.08;
    const open = round(basePrice * (1 + wave * 0.5 + drift));
    const close = round(basePrice * (1 + wave * 0.62 + drift + (index % 3 - 1) * volatility * 0.08));
    const high = round(Math.max(open, close) * (1 + volatility * 0.18));
    const low = round(Math.min(open, close) * (1 - volatility * 0.15));

    return {
      label: `${index + 1}${unit}`,
      open,
      high,
      low,
      close,
      volume: Math.max(1, Math.round(baseVolume * (0.7 + (index % 5) * 0.11))),
      stockCount: Math.max(1, Math.round(baseVolume * (4.8 + Math.cos(index * 0.7) * 0.55))),
      changeRate: open > 0 ? round(close / open - 1) : 0,
    };
  });
}

function createVariant(
  seed: SeedItem,
  exterior: ExteriorCondition,
  kind: ItemVariant["kind"],
  exteriorIndex: number,
): ItemVariant {
  const priceMultiplier =
    exteriorPriceMultipliers[exterior] * kindPriceMultipliers[kind];
  const spreadMultiplier =
    0.86 + exteriorIndex * 0.12 + (kind === "普通" ? 0 : kind === "StatTrak" ? 0.18 : 0.28);
  const volatilityMultiplier =
    0.82 + exteriorIndex * 0.1 + (kind === "普通" ? 0 : kind === "StatTrak" ? 0.14 : 0.22);
  const baseBuy = round(seed.baseBuy * priceMultiplier);
  const steamSell = round(seed.steamSell * priceMultiplier);
  const spread = Math.min(0.34, seed.spread * spreadMultiplier);
  const volatility7d = Math.min(0.42, seed.volatility7d * volatilityMultiplier);
  const volumeFactor = Math.max(0.18, 1 / Math.sqrt(priceMultiplier));
  const volume7d = Math.max(1, Math.round(seed.volume7d * volumeFactor));
  const platformQuotes = createPlatformQuotes(baseBuy, volume7d);
  const steamExpectedNetPrice = round(steamSell * 0.85);
  const bestCashout = Math.max(...platformQuotes.map((quote) => quote.cashoutPrice));
  const visual = itemVisuals[seed.id] ?? {
    accent: "#b9812f",
  };
  const baseName =
    seed.exterior === "无磨损"
      ? seed.name
      : seed.name.replace(seed.exterior, exterior);
  const fullName = `${baseName}${kind === "普通" ? "" : ` ${kind}`}`;

  return {
    id: `${seed.id}-${kind}-${exterior}`,
    name: fullName,
    englishName: `${seed.englishName} ${kind === "普通" ? "" : kind}`.trim(),
    kind,
    exterior,
    imageUrl: getItemImageUrl(seed, visual),
    imageAlt: fullName,
    imageAccent: visual.accent,
    steamSellPrice: steamSell,
    steamHighestBuyOrder: round(steamSell * (0.78 - Math.min(spread, 0.18))),
    steamLowestSellOrder: steamSell,
    steamExpectedNetPrice,
    steamCashoutValue: round(bestCashout),
    platformQuotes,
    buySellSpreadRate: spread,
    volatility24h: round(volatility7d * 0.45),
    volatility7d,
    volatility30d: round(volatility7d * 1.65),
    estimatedTimeToSell: getVariantTimeToSell(seed.estimatedTimeToSell, priceMultiplier, kind),
    sellOrderCount: Math.max(2, Math.round(volume7d * 0.42)),
    buyOrderCount: Math.max(1, Math.round(volume7d * 0.26)),
    volume24h: Math.max(1, Math.round(seed.volume24h * volumeFactor)),
    volume7d,
    volume30d: Math.max(3, Math.round(seed.volume30d * volumeFactor)),
    riskNotes: getVariantRiskNotes(seed, spread, volatility7d, volume7d, priceMultiplier),
    audienceHint: getVariantAudienceHint(seed, priceMultiplier, volatility7d),
    trend: createTrend(steamSell, volatility7d, volume7d),
  };
}

function createVariantGroups(seed: SeedItem): ItemVariantGroup[] {
  const kinds = getVariantKinds(seed);
  const exteriors = seed.exterior === "无磨损" ? (["无磨损"] as ExteriorCondition[]) : exteriorOrder;

  return kinds.map((kind) => ({
    kind,
    variants: exteriors.map((exterior, index) =>
      createVariant(seed, exterior, kind, index),
    ),
  }));
}

function getVariantKinds(seed: SeedItem): ItemVariant["kind"][] {
  if (seed.itemType === "箱子") return ["普通"];
  if (seed.itemType === "贴纸") return ["普通", "纪念品"];
  if (seed.itemType === "枪皮") return ["普通", "StatTrak", "纪念品"];
  return ["普通", "StatTrak"];
}

function getItemImageUrl(
  seed: SeedItem,
  visual: { accent: string; steamImageUrl?: string },
) {
  if (visual.steamImageUrl) {
    return visual.steamImageUrl;
  }

  return createFallbackItemImage(seed, visual.accent);
}

function createFallbackItemImage(seed: SeedItem, accent: string) {
  const label = seed.weaponType === "Knife" ? "KNIFE" : seed.weaponType.toUpperCase();
  const shortName = seed.name.split("|")[1]?.trim().slice(0, 10) ?? seed.name.slice(0, 10);
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 220">
      <defs>
        <linearGradient id="bg" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stop-color="#fffaf1"/>
          <stop offset="1" stop-color="${accent}"/>
        </linearGradient>
        <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="10" stdDeviation="10" flood-color="#241f17" flood-opacity=".22"/>
        </filter>
      </defs>
      <rect width="320" height="220" rx="22" fill="url(#bg)" opacity=".94"/>
      <path d="M52 128 C92 104 133 91 176 86 C211 82 242 88 268 103 L258 126 C219 116 179 117 139 130 C105 141 78 148 52 146 Z" fill="#282824" filter="url(#shadow)"/>
      <path d="M132 136 L208 117 L252 128" fill="none" stroke="#f7f0df" stroke-width="7" stroke-linecap="round" opacity=".72"/>
      <circle cx="86" cy="138" r="11" fill="${accent}" stroke="#fff7e8" stroke-width="5"/>
      <text x="24" y="42" fill="#24231f" font-family="Arial, sans-serif" font-size="22" font-weight="800">${label}</text>
      <text x="24" y="190" fill="#24231f" font-family="Arial, sans-serif" font-size="20" font-weight="800">${shortName}</text>
    </svg>
  `;

  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

function getVariantTimeToSell(
  baseTime: EstimatedTimeToSell,
  priceMultiplier: number,
  kind: ItemVariant["kind"],
): EstimatedTimeToSell {
  if (priceMultiplier > 1.7 || kind === "纪念品") return "7 天以上";
  if (priceMultiplier > 1.35 || kind === "StatTrak") return "3 到 7 天";
  return baseTime;
}

function createItem(seed: SeedItem, index: number): MarketItem {
  const platformQuotes = createPlatformQuotes(seed.baseBuy, seed.volume7d);
  const bestCashout = Math.max(...platformQuotes.map((quote) => quote.cashoutPrice));
  const steamExpectedNetPrice = round(seed.steamSell * 0.85);
  const variantGroups = createVariantGroups(seed);
  const visual = itemVisuals[seed.id] ?? {
    accent: "#b9812f",
  };

  return {
    id: seed.id,
    name: seed.name,
    englishName: seed.englishName,
    game: "CS2",
    itemType: seed.itemType,
    weaponType: seed.weaponType,
    exterior: seed.exterior,
    imageUrl: getItemImageUrl(seed, visual),
    imageAlt: seed.name,
    imageAccent: visual.accent,
    priceBand: seed.priceBand,
    tags: seed.tags,
    thirdPartyBuyPrice: seed.baseBuy,
    steamSellPrice: seed.steamSell,
    steamHighestBuyOrder: round(seed.steamSell * (0.78 - Math.min(seed.spread, 0.18))),
    steamLowestSellOrder: seed.steamSell,
    steamExpectedNetPrice,
    steamCashoutValue: round(bestCashout),
    platformQuotes,
    variantGroups,
    volume24h: seed.volume24h,
    volume7d: seed.volume7d,
    volume30d: seed.volume30d,
    estimatedTimeToSell: seed.estimatedTimeToSell,
    sellOrderCount: Math.max(3, Math.round(seed.volume7d * 0.42)),
    buyOrderCount: Math.max(2, Math.round(seed.volume7d * 0.26)),
    buySellSpreadRate: seed.spread,
    volatility24h: round(seed.volatility7d * 0.45),
    volatility7d: seed.volatility7d,
    volatility30d: round(seed.volatility7d * 1.65),
    feeImpactRate: seed.itemType === "箱子" ? 0.12 : 0.15,
    dataFreshnessLevel: seed.freshness,
    sourceType: "模拟数据",
    sourceName: "UU / BUFF / C5 / ECO / IGXE 模拟聚合",
    updatedAt: `2026-05-24 ${String(10 + (index % 8)).padStart(2, "0")}:${String((index * 7) % 60).padStart(2, "0")}`,
    activity: seed.activity,
    riskLevel: seed.riskLevel,
    strengths: getStrengths(seed),
    risks: getRisks(seed),
    bestFor: getBestFor(seed),
  };
}

function getVariantRiskNotes(
  seed: SeedItem,
  spread: number,
  volatility7d: number,
  volume7d: number,
  priceMultiplier: number,
) {
  const notes = [
    `价差约 ${(spread * 100).toFixed(1)}%，买卖之间会先损耗这部分空间。`,
    `7 天波动约 ${(volatility7d * 100).toFixed(1)}%，挂单等待越久越需要留安全边际。`,
  ];

  if (volume7d < 80) notes.push("近 7 天成交偏少，可能需要更久才能按目标价卖出。");
  if (priceMultiplier > 1.4) notes.push("价格层级更高，单次试错成本更大。");
  if (seed.freshness !== "较新") notes.push("数据新鲜度一般，真实接入后需要优先刷新报价。");

  return notes;
}

function getVariantAudienceHint(
  seed: SeedItem,
  priceMultiplier: number,
  volatility7d: number,
) {
  if (seed.estimatedTimeToSell === "24 小时内" && volatility7d <= 0.08) {
    return "更适合希望快速倒余额、少等成交的用户。";
  }

  if (priceMultiplier > 1.4 || volatility7d >= 0.15) {
    return "更适合愿意慢慢挂单、追求更高倍数但能接受波动的用户。";
  }

  return "适合在速度和收益之间做平衡的用户。";
}

function getStrengths(seed: SeedItem) {
  const strengths = [
    `${seed.volume7d} 次 7 天模拟成交`,
    `${seed.estimatedTimeToSell}成交时间估算`,
  ];

  if (seed.tags.includes("高成交")) strengths.push("流动性参考较好");
  if (seed.tags.includes("高倍数")) strengths.push("理论余额放大空间较高");
  if (seed.riskLevel === "低") strengths.push("适合新手优先研究");

  return strengths;
}

function getRisks(seed: SeedItem) {
  const risks = [
    `7 天价格波动约 ${(seed.volatility7d * 100).toFixed(1)}%`,
    `买卖价差约 ${(seed.spread * 100).toFixed(1)}%`,
  ];

  if (seed.riskLevel === "高") risks.push("高价或低流动性会放大等待成本");
  if (seed.freshness !== "较新") risks.push("数据新鲜度一般，需要谨慎参考");

  return risks;
}

function getBestFor(seed: SeedItem) {
  if (seed.riskLevel === "低") return "适合新手、小额测试或更重视稳定的用户。";
  if (seed.riskLevel === "中") return "适合愿意在收益和风险之间做平衡的用户。";
  return "适合能接受等待、波动和较高不确定性的激进用户。";
}

function round(value: number) {
  return Math.round(value * 100) / 100;
}

export const marketItems: MarketItem[] = seedItems.map(createItem);
