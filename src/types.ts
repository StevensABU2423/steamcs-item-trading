export type RiskLevel = "低" | "中" | "高";

export type ActivityLevel = "低" | "中" | "高";

export type TargetMode = "topup" | "cashout";

export type WeightModel = "conservative" | "balanced" | "aggressive" | "custom";

export type TrendRange = "hour" | "day" | "week" | "month";

export type VariantKind = "普通" | "StatTrak" | "纪念品";

export type ChartView = "line" | "kline";

export type ExteriorCondition =
  | "崭新出厂"
  | "略有磨损"
  | "久经沙场"
  | "破损不堪"
  | "无磨损";

export type SortKey =
  | "overallScore"
  | "topUpMultiplier"
  | "cashoutRate"
  | "volume7d"
  | "volatility7d"
  | "updatedAt";

export type MarketViewMode = "market" | "demand";

export type FilterSection = "区间" | "类型" | "外观" | "类别" | "品质" | "风险";

export type PlatformName = "UU" | "BUFF" | "C5" | "ECO" | "IGXE";

export type EstimatedTimeToSell =
  | "24 小时内"
  | "1 到 3 天"
  | "3 到 7 天"
  | "7 天以上";

export type DataFreshnessLevel = "较新" | "可参考" | "需谨慎" | "过旧";

export type PlatformQuote = {
  platform: PlatformName;
  buyPrice: number;
  cashoutPrice: number;
  volume7d: number;
};

export type TrendPoint = {
  label: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  stockCount: number;
  changeRate: number;
};

export type ScoreWeights = {
  returnScore: number;
  liquidityScore: number;
  stabilityScore: number;
  spreadScore: number;
  feeScore: number;
};

export type ScoreBreakdown = ScoreWeights & {
  overallScore: number;
};

export type MarketItem = {
  id: string;
  name: string;
  englishName: string;
  game: string;
  itemType: string;
  weaponType: string;
  exterior: string;
  imageUrl: string;
  imageAlt: string;
  imageAccent: string;
  priceBand: "低价" | "中价" | "高价";
  tags: string[];
  thirdPartyBuyPrice: number;
  steamSellPrice: number;
  steamHighestBuyOrder: number;
  steamLowestSellOrder: number;
  steamExpectedNetPrice: number;
  steamCashoutValue: number;
  platformQuotes: PlatformQuote[];
  variantGroups: ItemVariantGroup[];
  volume24h: number;
  volume7d: number;
  volume30d: number;
  estimatedTimeToSell: EstimatedTimeToSell;
  sellOrderCount: number;
  buyOrderCount: number;
  buySellSpreadRate: number;
  volatility24h: number;
  volatility7d: number;
  volatility30d: number;
  feeImpactRate: number;
  dataFreshnessLevel: DataFreshnessLevel;
  sourceType: "模拟数据" | "Steam" | "第三方平台" | "人工录入";
  sourceName: string;
  updatedAt: string;
  activity: ActivityLevel;
  riskLevel: RiskLevel;
  strengths: string[];
  risks: string[];
  bestFor: string;
};

export type ItemVariantGroup = {
  kind: VariantKind;
  variants: ItemVariant[];
};

export type ItemVariant = {
  id: string;
  name: string;
  englishName: string;
  kind: VariantKind;
  exterior: ExteriorCondition;
  imageUrl: string;
  imageAlt: string;
  imageAccent: string;
  steamSellPrice: number;
  steamHighestBuyOrder: number;
  steamLowestSellOrder: number;
  steamExpectedNetPrice: number;
  steamCashoutValue: number;
  platformQuotes: PlatformQuote[];
  buySellSpreadRate: number;
  volatility24h: number;
  volatility7d: number;
  volatility30d: number;
  estimatedTimeToSell: EstimatedTimeToSell;
  sellOrderCount: number;
  buyOrderCount: number;
  volume24h: number;
  volume7d: number;
  volume30d: number;
  riskNotes: string[];
  audienceHint: string;
  trend: Record<TrendRange, TrendPoint[]>;
};

export type ScoredMarketItem = MarketItem & {
  topUpMultiplier: number;
  cashoutRate: number;
  scoreBreakdown: ScoreBreakdown;
};

export type AdvancedFilters = {
  minPrice: number | null;
  maxPrice: number | null;
  minVolume24h: number | null;
  maxVolume24h: number | null;
  minSteamDiscount: number | null;
  maxSteamDiscount: number | null;
  minCashoutRate: number | null;
  maxCashoutRate: number | null;
  itemTypes: string[];
  exteriors: ExteriorCondition[];
  weaponTypes: string[];
  variantKinds: VariantKind[];
  riskLevels: RiskLevel[];
};

export type DemandIntent = {
  query: string;
  budgetMin: number | null;
  budgetMax: number | null;
  minVolume24h: number | null;
  maxVolume24h: number | null;
  steamDiscountMin: number | null;
  steamDiscountMax: number | null;
  itemTypes: string[];
  speedPreference: "quick" | "balanced" | "yield" | null;
  summary: string[];
};
