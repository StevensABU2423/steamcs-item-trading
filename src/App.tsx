import { useMemo, useState, type CSSProperties, type MouseEvent } from "react";
import { marketItems } from "./data/items";
import {
  applyAdvancedFilters,
  calculateCashoutValue,
  calculateSteamTopUpValue,
  createEmptyFilters,
  defaultWeightModels,
  formatCurrency,
  formatMultiplier,
  formatPercent,
  formatScore,
  getBestBuyPlatform,
  getBestCashoutPlatform,
  getCashoutPlatformAnalysis,
  getDemandResultItems,
  getTopUpPlatformAnalysis,
  getWeightTotal,
  normalizeWeights,
  parseDemandQuery,
  scoreItems,
  weightLabels,
} from "./lib/calculations";
import type {
  AdvancedFilters,
  ChartView,
  FilterSection,
  ExteriorCondition,
  ItemVariant,
  MarketViewMode,
  MarketItem,
  ScoreWeights,
  ScoredMarketItem,
  SortKey,
  TargetMode,
  TrendRange,
  VariantKind,
  WeightModel,
} from "./types";

const modelOptions: Array<[WeightModel, string]> = [
  ["conservative", "稳健"],
  ["balanced", "均衡"],
  ["aggressive", "激进"],
  ["custom", "自定义"],
];

const trendRangeOptions: Array<[TrendRange, string]> = [
  ["hour", "时"],
  ["day", "日"],
  ["week", "周"],
  ["month", "月"],
];

const chartViewOptions: Array<[ChartView, string]> = [
  ["line", "走势图"],
  ["kline", "K线图"],
];

const filterSections: FilterSection[] = [
  "区间",
  "类型",
  "外观",
  "类别",
  "品质",
  "风险",
];

const presetPriceRanges = [
  { label: "5 以下", min: null, max: 5 },
  { label: "5 ~ 20", min: 5, max: 20 },
  { label: "20 ~ 100", min: 20, max: 100 },
  { label: "100 ~ 500", min: 100, max: 500 },
  { label: "500 ~ 2000", min: 500, max: 2000 },
  { label: "2000 以上", min: 2000, max: null },
];

function App() {
  const [expandedItemId, setExpandedItemId] = useState(marketItems[0].id);
  const [targetMode, setTargetMode] = useState<TargetMode>("topup");
  const [viewMode, setViewMode] = useState<MarketViewMode>("market");
  const [weightModel, setWeightModel] = useState<WeightModel>("balanced");
  const [customWeights, setCustomWeights] = useState<ScoreWeights>(
    defaultWeightModels.balanced,
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [demandQuery, setDemandQuery] = useState(
    "成本在5块以内，交易量每天100以上，赚到steam的折扣大概是6折到7折的枪皮",
  );
  const [sortKey, setSortKey] = useState<SortKey>("overallScore");
  const [filterPanelOpen, setFilterPanelOpen] = useState(false);
  const [filterSection, setFilterSection] = useState<FilterSection>("区间");
  const [filters, setFilters] = useState<AdvancedFilters>(createEmptyFilters);
  const [draftFilters, setDraftFilters] = useState<AdvancedFilters>(createEmptyFilters);
  const [calculatorOpen, setCalculatorOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [steamBalance, setSteamBalance] = useState(500);
  const [cashoutDiscount, setCashoutDiscount] = useState(0.72);
  const [cashoutFee, setCashoutFee] = useState(0.03);
  const [rmbBudget, setRmbBudget] = useState(300);
  const [buyPrice, setBuyPrice] = useState(78);
  const [steamSellPrice, setSteamSellPrice] = useState(126);
  const [steamFee, setSteamFee] = useState(0.15);

  const activeWeights =
    weightModel === "custom" ? customWeights : defaultWeightModels[weightModel];
  const normalizedWeights = normalizeWeights(activeWeights);

  const scoredItems = useMemo(
    () => scoreItems(marketItems, targetMode, activeWeights, rmbBudget),
    [activeWeights, rmbBudget, targetMode],
  );

  const searchedItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return scoredItems
      .filter((item) => {
        if (!query) return true;

        return [
          item.name,
          item.englishName,
          item.weaponType,
          item.itemType,
          item.exterior,
          item.priceBand,
          ...item.tags,
        ]
          .join(" ")
          .toLowerCase()
          .includes(query);
      });
  }, [scoredItems, searchQuery]);

  const filteredItems = useMemo(
    () =>
      applyAdvancedFilters(searchedItems, filters)
        .sort((a, b) => getSortValue(b, sortKey) - getSortValue(a, sortKey))
        .slice(0, 50),
    [filters, searchedItems, sortKey],
  );

  const demandIntent = useMemo(() => parseDemandQuery(demandQuery), [demandQuery]);
  const demandItems = useMemo(
    () => getDemandResultItems(searchedItems, demandIntent),
    [demandIntent, searchedItems],
  );
  const activeItems = viewMode === "market" ? filteredItems : demandItems;
  const topItem = activeItems[0] ?? scoredItems[0];
  const itemTypeOptions = useMemo(
    () => Array.from(new Set(marketItems.map((item) => item.itemType))),
    [],
  );
  const weaponTypeOptions = useMemo(
    () => Array.from(new Set(marketItems.map((item) => item.weaponType))),
    [],
  );

  const cashoutResult = calculateCashoutValue(
    steamBalance,
    cashoutDiscount,
    cashoutFee,
  );
  const topUpResult = calculateSteamTopUpValue(
    rmbBudget,
    buyPrice,
    steamSellPrice,
    steamFee,
  );

  return (
    <>
      <header className="market-header">
        <div className="brand-mark">
          <span>魔术师</span>
          <strong>饰品行情终端</strong>
        </div>
        <nav aria-label="主导航">
          <a href="#market">饰品市场</a>
          <a href="#weights">权重模型</a>
          <a href="#data-note">数据说明</a>
        </nav>
      </header>

      <section className="development-note" aria-label="开发状态提示">
        目前正在开发状态，数据为随机生成，还不能做为参考，如果觉得本页面对您有帮助，欢迎先收藏。
      </section>

      <main className="market-shell" id="market">
        <section className="market-toolbar">
          <div>
            <p className="eyebrow">MAGICIAN MARKET TERMINAL</p>
            <h1>饰品余额路径与跨平台报价</h1>
          </div>
          <div className="market-stats">
            <Metric label="结果" value={`${activeItems.length}`} />
            <Metric
              label={targetMode === "topup" ? "最高放大" : "最高回收"}
              value={
                targetMode === "topup"
                  ? formatMultiplier(topItem.topUpMultiplier)
                  : formatPercent(topItem.cashoutRate)
              }
            />
            <Metric label="数据" value="模拟" />
          </div>
        </section>

        <section className="control-strip">
          <div className="view-mode-tabs" aria-label="结果模式">
            <button
              className={viewMode === "market" ? "active" : ""}
              type="button"
              onClick={() => setViewMode("market")}
            >
              市场排序
            </button>
            <button
              className={viewMode === "demand" ? "active" : ""}
              type="button"
              onClick={() => setViewMode("demand")}
            >
              按需求生成
            </button>
          </div>

          <div className="toggle-group" aria-label="交易路径">
            <button
              className={targetMode === "topup" ? "active" : ""}
              type="button"
              onClick={() => setTargetMode("topup")}
            >
              人民币 → Steam 余额
            </button>
            <button
              className={targetMode === "cashout" ? "active" : ""}
              type="button"
              onClick={() => setTargetMode("cashout")}
            >
              Steam 余额 → 人民币
            </button>
          </div>

          <input
            aria-label="搜索饰品"
            className="market-search"
            placeholder="搜索 AK、AWP、箱子、贴纸、高成交..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />

          <select
            aria-label="排序方式"
            className="market-select"
            value={sortKey}
            onChange={(event) => setSortKey(event.target.value as SortKey)}
          >
            <option value="overallScore">综合评分</option>
            <option value="topUpMultiplier">放大率</option>
            <option value="cashoutRate">回收率</option>
            <option value="volume7d">7 天成交量</option>
            <option value="volatility7d">7 天波动</option>
            <option value="updatedAt">更新时间</option>
          </select>

          <button
            className="filter-trigger"
            type="button"
            onClick={() => {
              setDraftFilters(filters);
              setFilterPanelOpen(true);
            }}
          >
            详细筛选
          </button>
        </section>

        {viewMode === "demand" && (
          <section className="demand-workbench">
            <div className="demand-input-card">
              <div>
                <p className="eyebrow">需求理解工作台</p>
                <strong>直接写你的条件，我们先做规则识别和自动排序</strong>
              </div>
              <textarea
                aria-label="输入你的筛选需求"
                className="demand-textarea"
                placeholder="例如：成本在5块以内，交易量每天100以上，赚到steam的折扣大概是6折到7折的枪皮"
                value={demandQuery}
                onChange={(event) => setDemandQuery(event.target.value)}
              />
              <div className="demand-summary">
                {demandIntent.summary.length > 0 ? (
                  demandIntent.summary.map((text) => (
                    <span className="summary-chip" key={text}>
                      {text}
                    </span>
                  ))
                ) : (
                  <span className="summary-chip muted">还没有识别出明确限制条件</span>
                )}
              </div>
            </div>
            <div className="demand-result-note">
              <strong>生成逻辑</strong>
              <p>
                先按你写的预算、成交量、Steam 折扣和类型做硬筛选，再根据你更偏快出、
                更稳还是更高倍数进行排序。
              </p>
            </div>
          </section>
        )}

        <section className="model-bar" id="weights">
          <div className="model-tabs">
            {modelOptions.map(([value, label]) => (
              <button
                className={weightModel === value ? "active" : ""}
                key={value}
                type="button"
                onClick={() => setWeightModel(value)}
              >
                {label}
              </button>
            ))}
          </div>
          <p>
            权重表示你更看重哪些因素；系统会自动按比例换算为 100%。
            当前输入合计 {getWeightTotal(activeWeights).toFixed(0)}%，实际计算已归一化。
          </p>
        </section>

        <section className="weights-compact">
          {Object.entries(activeWeights).map(([key, value]) => (
            <label className="weight-chip" key={key}>
              <span>{weightLabels[key as keyof ScoreWeights]}</span>
              <input
                disabled={weightModel !== "custom"}
                max="80"
                min="0"
                type="range"
                value={value}
                onChange={(event) =>
                  setCustomWeights({
                    ...customWeights,
                    [key]: Number(event.target.value),
                  })
                }
              />
              <strong>
                {normalizedWeights[key as keyof ScoreWeights].toFixed(0)}%
              </strong>
            </label>
          ))}
        </section>

        <section className="metric-explainer">
          <div>
            <strong>价差健康</strong>
            <p>价差越小，买入和卖出之间的损耗越可控；价差过大时，表面收益更容易被挂单和价格变化吃掉。</p>
          </div>
          <div>
            <strong>手续费健康</strong>
            <p>手续费越低，最终到手越接近表面价差；手续费高时，原本看起来划算的路径可能被扣费抹平。</p>
          </div>
        </section>

        <section className="market-table-card">
          <div className="path-note">
            {viewMode === "market"
              ? targetMode === "topup"
                ? "当前路径：第三方平台买入，Steam 卖出，核心指标为手续费后 Steam 余额放大率。"
                : "当前路径：Steam 买入，第三方平台卖出/回收，核心指标为人民币回收率。"
              : "当前为按需求生成列表：会先按文字条件筛掉不符合的饰品，再对剩余结果做优先级排序。"}
          </div>
          <div className="table-wrap">
            <table className="market-table">
              <thead>
                <tr>
                  <th>排名</th>
                  <th>饰品</th>
                  <th>买入</th>
                  <th>卖出</th>
                  <th>到账</th>
                  <th>{targetMode === "topup" ? "放大率" : "回收率"}</th>
                  <th>评分</th>
                  <th>成交</th>
                  <th>波动</th>
                  <th>数据</th>
                </tr>
              </thead>
              <tbody>
                {activeItems.map((item, index) => (
                  <MarketRow
                    expanded={expandedItemId === item.id}
                    index={index}
                    item={item}
                    key={item.id}
                    onCopy={(message) => showToast(message, setToastMessage)}
                    onPlatformClick={(message) => showToast(message, setToastMessage)}
                    onToggle={() =>
                      setExpandedItemId(
                        expandedItemId === item.id ? "" : item.id,
                      )
                    }
                    targetMode={targetMode}
                  />
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="data-note" id="data-note">
          <strong>数据说明</strong>
          <p>
            当前为模拟数据，用于验证搜索、排序、权重和交易路径。真实价格会受到市场波动、
            成交量、手续费、平台规则和数据更新时间影响，结果仅作估算辅助。
          </p>
        </section>
      </main>

      <FilterPanel
        draftFilters={draftFilters}
        filterSection={filterSection}
        itemTypeOptions={itemTypeOptions}
        open={filterPanelOpen}
        setDraftFilters={setDraftFilters}
        setFilterSection={setFilterSection}
        setOpen={setFilterPanelOpen}
        weaponTypeOptions={weaponTypeOptions}
        onApply={() => {
          setFilters(draftFilters);
          setFilterPanelOpen(false);
          setViewMode("market");
        }}
        onReset={() => {
          const empty = createEmptyFilters();
          setDraftFilters(empty);
          setFilters(empty);
        }}
      />

      <FloatingCalculator
        buyPrice={buyPrice}
        cashoutDiscount={cashoutDiscount}
        cashoutFee={cashoutFee}
        cashoutResult={cashoutResult}
        open={calculatorOpen}
        rmbBudget={rmbBudget}
        setBuyPrice={setBuyPrice}
        setCashoutDiscount={setCashoutDiscount}
        setCashoutFee={setCashoutFee}
        setOpen={setCalculatorOpen}
        setRmbBudget={setRmbBudget}
        setSteamBalance={setSteamBalance}
        setSteamFee={setSteamFee}
        setSteamSellPrice={setSteamSellPrice}
        steamBalance={steamBalance}
        steamFee={steamFee}
        steamSellPrice={steamSellPrice}
        topUpResult={topUpResult}
      />
      {toastMessage && <div className="toast-message">{toastMessage}</div>}
    </>
  );
}

function MarketRow({
  expanded,
  index,
  item,
  onCopy,
  onPlatformClick,
  onToggle,
  targetMode,
}: {
  expanded: boolean;
  index: number;
  item: ScoredMarketItem;
  onCopy: (message: string) => void;
  onPlatformClick: (message: string) => void;
  onToggle: () => void;
  targetMode: TargetMode;
}) {
  const path = getTradePath(item, targetMode);

  return (
    <>
      <tr className={expanded ? "expanded" : ""} onClick={onToggle}>
        <td>
          <span className="rank-pill">{index + 1}</span>
        </td>
        <td className="item-cell">
          <div className="item-identity">
            <ItemThumb item={item} size="small" />
            <div>
              <button
                className="copy-name"
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  copyItemName(item, onCopy);
                }}
              >
                {item.name}
              </button>
              <small>
                {item.weaponType} · {item.itemType} · {item.exterior}
              </small>
            </div>
          </div>
        </td>
        <td>
          <PlatformButton
            label={path.buyPlatform}
            onClick={onPlatformClick}
            price={path.buyPrice}
          />
        </td>
        <td>
          <PlatformButton
            label={path.sellPlatform}
            onClick={onPlatformClick}
            price={path.sellPrice}
          />
        </td>
        <td>
          <strong>{formatCurrency(path.netValue)}</strong>
          <small>{path.netLabel}</small>
        </td>
        <td className="hot-number">
          {targetMode === "topup"
            ? formatMultiplier(item.topUpMultiplier)
            : formatPercent(item.cashoutRate)}
        </td>
        <td>
          <ScoreBadge score={item.scoreBreakdown.overallScore} />
        </td>
        <td>
          <strong>{item.estimatedTimeToSell}</strong>
          <small>{item.volume7d} / 7 天</small>
        </td>
        <td>{formatPercent(item.volatility7d)}</td>
        <td>
          <span className="freshness">{item.dataFreshnessLevel}</span>
        </td>
      </tr>
      {expanded && (
        <tr className="inline-detail-row">
          <td colSpan={10}>
            <InlineDetail
              item={item}
              onCopy={onCopy}
              onPlatformClick={onPlatformClick}
              targetMode={targetMode}
            />
          </td>
        </tr>
      )}
    </>
  );
}

function InlineDetail({
  item,
  onCopy,
  onPlatformClick,
  targetMode,
}: {
  item: ScoredMarketItem;
  onCopy: (message: string) => void;
  onPlatformClick: (message: string) => void;
  targetMode: TargetMode;
}) {
  const firstGroup = item.variantGroups[0];
  const [researchOpen, setResearchOpen] = useState(false);
  const [selectedKind, setSelectedKind] = useState(firstGroup?.kind ?? "普通");
  const [selectedExterior, setSelectedExterior] = useState<ExteriorCondition>(
    (item.exterior as ExteriorCondition) ?? firstGroup?.variants[0]?.exterior ?? "略有磨损",
  );
  const [trendRange, setTrendRange] = useState<TrendRange>("day");
  const [chartView, setChartView] = useState<ChartView>("line");
  const selectedGroup =
    item.variantGroups.find((group) => group.kind === selectedKind) ??
    firstGroup;
  const selectedVariant =
    selectedGroup?.variants.find((variant) => variant.exterior === selectedExterior) ??
    selectedGroup?.variants[0];

  if (!selectedVariant) {
    return null;
  }

  const selectedItem = {
    ...item,
    ...selectedVariant,
  } as ScoredMarketItem;
  const path = getTradePath(selectedItem, targetMode);
  const topUpAnalysis = getTopUpPlatformAnalysis(selectedItem);
  const cashoutAnalysis = getCashoutPlatformAnalysis(selectedItem);
  const riskSummary = selectedVariant.riskNotes.slice(0, 2).join(" ");

  return (
    <div className="inline-detail">
      <div className="compact-analysis-head">
        <ItemThumb item={selectedItem} size="medium" />
        <div>
          <span>价格分析</span>
          <strong>{selectedItem.name}</strong>
          <p>{selectedVariant.audienceHint}</p>
        </div>
        <div className="compact-actions">
          <button type="button" onClick={() => copyItemName(selectedItem, onCopy)}>
            复制饰品信息
          </button>
          <button type="button" onClick={() => setResearchOpen(!researchOpen)}>
            {researchOpen ? "收起饰品研究台" : "展开饰品研究台"}
          </button>
        </div>
      </div>
      <div className="detail-summary">
        <div>
          <span>交易路径</span>
          <strong>
            {path.buyPlatform} 买入 → {path.sellPlatform} 卖出
          </strong>
          <p>{path.explain}</p>
        </div>
        <div>
          <span>{targetMode === "topup" ? "手续费后到账" : "回收到账"}</span>
          <strong>{formatCurrency(path.netValue)}</strong>
          <p>{path.netLabel}</p>
        </div>
        <div>
          <span>Steam 买卖盘</span>
          <div className="steam-order-pair">
            <strong>最高订购 {formatCurrency(selectedItem.steamHighestBuyOrder)}</strong>
            <strong>最低售价 {formatCurrency(selectedItem.steamLowestSellOrder)}</strong>
          </div>
          <p>最高订购是当前买家愿意出的最高价；最低售价是当前卖家挂出的最低价。</p>
        </div>
        <div>
          <span>风险原因</span>
          <strong>{getRiskHeadline(selectedVariant)}</strong>
          <p>{riskSummary}</p>
        </div>
      </div>

      <div className="quote-grid">
        {targetMode === "topup"
          ? topUpAnalysis.map((analysis) => (
              <div key={analysis.platform}>
                <span>{analysis.platform}</span>
                <PlatformButton
                  label="买入"
                  onClick={onPlatformClick}
                  platform={analysis.platform}
                  price={analysis.buyPrice}
                />
                <small>Steam 到账 {formatCurrency(analysis.netSteamBalance)}</small>
                <b className={analysis.netProfit >= 0 ? "positive" : "negative"}>
                  净差价 {formatCurrency(analysis.netProfit)}
                </b>
                <small>等效 {formatPercent(analysis.equivalentDiscount)} 充值</small>
              </div>
            ))
          : cashoutAnalysis.map((analysis) => (
              <div key={analysis.platform}>
                <span>{analysis.platform}</span>
                <small>Steam 买入 {formatCurrency(analysis.steamCost)}</small>
                <PlatformButton
                  label="回收"
                  onClick={onPlatformClick}
                  platform={analysis.platform}
                  price={analysis.cashoutValue}
                />
                <b className="negative">损失 {formatCurrency(analysis.loss)}</b>
                <small>回收率 {formatPercent(analysis.cashoutRate)}</small>
              </div>
            ))}
        <div className="steam-quote">
          <span>Steam</span>
          <PlatformButton
            label="最低售价"
            onClick={onPlatformClick}
            platform="Steam"
            price={selectedItem.steamLowestSellOrder}
          />
          <PlatformButton
            label="最高订购"
            onClick={onPlatformClick}
            platform="Steam"
            price={selectedItem.steamHighestBuyOrder}
          />
        </div>
      </div>

      {researchOpen && (
        <div className="research-panel">
          <div className="research-head">
            <ItemThumb item={selectedItem} size="large" />
            <div>
              <span>饰品研究台</span>
              <strong>{selectedItem.name}</strong>
              <p>
                {selectedItem.englishName} · {selectedVariant.kind} · {selectedVariant.exterior}
              </p>
            </div>
            <div className="research-actions">
              <small>{selectedVariant.audienceHint}</small>
            </div>
          </div>

          <div className="kind-tabs" aria-label="饰品类型选择">
            {item.variantGroups.map((group) => (
              <button
                className={selectedGroup?.kind === group.kind ? "active" : ""}
                key={group.kind}
                type="button"
                onClick={() => {
                  setSelectedKind(group.kind);
                  setSelectedExterior(group.variants[0]?.exterior ?? "略有磨损");
                }}
              >
                {group.kind}
              </button>
            ))}
          </div>

          <div className="variant-strip" aria-label="磨损度选择">
            {selectedGroup?.variants.map((variant) => (
              <button
                className={selectedVariant.id === variant.id ? "active" : ""}
                key={variant.id}
                type="button"
                onClick={() => setSelectedExterior(variant.exterior)}
              >
                <span>{variant.kind}</span>
                <strong>{variant.exterior}</strong>
                <small>{formatCurrency(variant.steamLowestSellOrder)}</small>
              </button>
            ))}
          </div>

          <ResearchTrend
            chartView={chartView}
            onChartViewChange={setChartView}
            onRangeChange={setTrendRange}
            range={trendRange}
            variant={selectedVariant}
          />

          <div className="detail-columns">
            <div>
              <h3>评分拆解</h3>
              <div className="score-bars">
                {Object.entries(item.scoreBreakdown)
                  .filter(([key]) => key !== "overallScore")
                  .map(([key, value]) => (
                    <div className="score-bar" key={key}>
                      <span>{weightLabels[key as keyof ScoreWeights]}</span>
                      <div>
                        <i style={{ width: `${value}%` }} />
                      </div>
                      <strong>{formatScore(value)}</strong>
                    </div>
                  ))}
              </div>
            </div>
            <div>
              <h3>风险提示</h3>
              <ul>
                {selectedVariant.riskNotes.map((risk) => (
                  <li key={risk}>{risk}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3>观察重点</h3>
              <ul>
                {getWatchPoints(selectedVariant, targetMode).map((strength) => (
                  <li key={strength}>{strength}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ItemThumb({
  item,
  size,
}: {
  item: Pick<MarketItem, "imageAccent" | "imageAlt" | "imageUrl" | "weaponType">;
  size: "small" | "medium" | "large";
}) {
  return (
    <div
      className={`item-thumb ${size}`}
      style={{ "--item-accent": item.imageAccent } as CSSProperties}
    >
      <img
        alt={item.imageAlt}
        loading="lazy"
        onError={(event) => {
          event.currentTarget.style.display = "none";
        }}
        src={item.imageUrl}
      />
      <span>{item.weaponType}</span>
    </div>
  );
}

function ResearchTrend({
  chartView,
  onChartViewChange,
  onRangeChange,
  range,
  variant,
}: {
  chartView: ChartView;
  onChartViewChange: (view: ChartView) => void;
  onRangeChange: (range: TrendRange) => void;
  range: TrendRange;
  variant: ItemVariant;
}) {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const points = variant.trend[range];
  const closes = points.map((point) => point.close);
  const lows = points.map((point) => point.low);
  const highs = points.map((point) => point.high);
  const volumes = points.map((point) => point.volume);
  const rawMin = Math.min(...lows);
  const rawMax = Math.max(...highs);
  const padding = Math.max((rawMax - rawMin) * 0.16, rawMax * 0.012);
  const min = Math.max(0, rawMin - padding);
  const max = rawMax + padding;
  const span = Math.max(1, max - min);
  const maxVolume = Math.max(...volumes, 1);
  const width = 920;
  const height = 320;
  const plotLeft = 74;
  const plotRight = 92;
  const plotTop = 28;
  const plotBottom = 70;
  const plotWidth = width - plotLeft - plotRight;
  const plotHeight = height - plotTop - plotBottom;
  const yTicks = makeTicks(min, max, 5);
  const volumeTicks = makeTicks(0, maxVolume, 3);
  const xAt = (index: number) =>
    plotLeft + (index / Math.max(1, points.length - 1)) * plotWidth;
  const yAt = (value: number) =>
    plotTop + ((max - value) / span) * plotHeight;
  const volumeY = (value: number) =>
    height - plotBottom + (1 - value / maxVolume) * 50;
  const linePath = points
    .map((point, index) => {
      const x = xAt(index);
      const y = yAt(point.close);
      return `${index === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
  const steamStockPath = points
    .map((point, index) => {
      const x = xAt(index);
      const y = yAt(point.close * (1 + Math.sin(index * 0.65) * 0.035));
      return `${index === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(" ");
  const ma5Path = makeMovingAveragePath(points, 5, xAt, yAt);
  const ma10Path = makeMovingAveragePath(points, 10, xAt, yAt);
  const ma20Path = makeMovingAveragePath(points, 20, xAt, yAt);
  const firstClose = closes[0] ?? 0;
  const lastClose = closes[closes.length - 1] ?? firstClose;
  const changeRate = firstClose > 0 ? lastClose / firstClose - 1 : 0;
  const latest = points[points.length - 1];
  const activeIndex = hoverIndex ?? Math.max(0, points.length - 1);
  const activePoint = points[activeIndex];
  const activeX = xAt(activeIndex);
  const activeY = activePoint ? yAt(activePoint.close) : yAt(lastClose);

  function handleChartMove(event: MouseEvent<SVGSVGElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const viewX = ((event.clientX - rect.left) / rect.width) * width;
    const rawIndex = Math.round(
      ((viewX - plotLeft) / plotWidth) * Math.max(1, points.length - 1),
    );
    const nextIndex = Math.max(0, Math.min(points.length - 1, rawIndex));
    setHoverIndex(nextIndex);
  }

  return (
    <div className="research-trend">
      <div className="trend-head">
        <div>
          <span>趋势观察</span>
          <strong>
            {formatCurrency(lastClose)} · {formatPercent(changeRate)}
          </strong>
          <p>
            纵坐标按当前波动自动缩放，避免小波动被夸大或大波动被压平。
          </p>
        </div>
        <div className="chart-view-tabs">
          {chartViewOptions.map(([value, label]) => (
            <button
              className={chartView === value ? "active" : ""}
              key={value}
              type="button"
              onClick={() => onChartViewChange(value)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="trend-tabs">
          {trendRangeOptions.map(([value, label]) => (
            <button
              className={range === value ? "active" : ""}
              key={value}
              type="button"
              onClick={() => onRangeChange(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="trend-terminal">
        <div className="chart-legend">
          <span className="legend-price">价格</span>
          <span className="legend-stock">在售数量</span>
          <span className="legend-volume">日成交量</span>
          {chartView === "kline" && (
            <>
              <span className="legend-ma5">MA5</span>
              <span className="legend-ma10">MA10</span>
              <span className="legend-ma20">MA20</span>
            </>
          )}
        </div>
        {activePoint && (
          <div className="chart-quote-line">
            时间：{activePoint.label}　开：{formatCurrency(activePoint.open)}　高：
            {formatCurrency(activePoint.high)}　低：{formatCurrency(activePoint.low)}　收：
            {formatCurrency(activePoint.close)}　成交量：{formatCompactNumber(activePoint.volume)}
           　在售：{formatCompactNumber(activePoint.stockCount)}　涨跌：
            {formatPercent(activePoint.changeRate)}
          </div>
        )}
        <svg
          aria-label={chartView === "line" ? "专业走势图" : "专业K线图"}
          onMouseLeave={() => setHoverIndex(null)}
          onMouseMove={handleChartMove}
          role="img"
          viewBox={`0 0 ${width} ${height}`}
        >
          <rect className="chart-bg" x="0" y="0" width={width} height={height} />
          {yTicks.map((tick) => {
            const y = yAt(tick);
            return (
              <g key={tick}>
                <line className="grid-line" x1={plotLeft} x2={width - plotRight} y1={y} y2={y} />
                <text className="axis-label left" x={plotLeft - 12} y={y + 4}>
                  {formatAxisNumber(tick)}
                </text>
                <text className="axis-label right" x={width - plotRight + 12} y={y + 4}>
                  {formatAxisNumber(tick)}
                </text>
              </g>
            );
          })}
          {points.map((point, index) => {
            if (index % Math.max(1, Math.floor(points.length / 6)) !== 0) return null;
            const x = xAt(index);
            return (
              <g key={point.label}>
                <line className="grid-line vertical" x1={x} x2={x} y1={plotTop} y2={height - plotBottom} />
                <text className="axis-label bottom" x={x} y={height - 22}>
                  {point.label}
                </text>
              </g>
            );
          })}
          <text className="axis-title" x={plotLeft} y={18}>金额（¥）</text>
          <text className="axis-title right-title" x={width - plotRight + 12} y={18}>成交量</text>

          {points.map((point, index) => {
            const barWidth = Math.max(5, plotWidth / points.length - 3);
            const barX = xAt(index) - barWidth / 2;
            const barY = volumeY(point.volume);
            const barHeight = height - plotBottom + 50 - barY;

            return (
              <rect
                className="volume-bar"
                height={Math.max(2, barHeight)}
                key={`${point.label}-volume`}
                width={barWidth}
                x={barX}
                y={barY}
              />
            );
          })}

          {volumeTicks.map((tick) => (
            <text
              className="axis-label volume"
              key={tick}
              x={width - plotRight + 12}
              y={volumeY(tick) + 4}
            >
              {formatCompactNumber(tick)}
            </text>
          ))}

          {chartView === "line" ? (
            <>
              <path className="stock-line" d={steamStockPath} fill="none" />
              <path className="price-line" d={linePath} fill="none" />
            </>
          ) : (
            <>
              {points.map((point, index) => {
                const x = xAt(index);
                const bodyWidth = Math.max(7, plotWidth / points.length - 4);
                const highY = yAt(point.high);
                const lowY = yAt(point.low);
                const openY = yAt(point.open);
                const closeY = yAt(point.close);
                const bodyY = Math.min(openY, closeY);
                const bodyHeight = Math.max(2, Math.abs(openY - closeY));
                const up = point.close >= point.open;

                return (
                  <g className={up ? "candle up" : "candle down"} key={point.label}>
                    <line x1={x} x2={x} y1={highY} y2={lowY} />
                    <rect
                      height={bodyHeight}
                      width={bodyWidth}
                      x={x - bodyWidth / 2}
                      y={bodyY}
                    />
                  </g>
                );
              })}
              <path className="ma-line ma5" d={ma5Path} fill="none" />
              <path className="ma-line ma10" d={ma10Path} fill="none" />
              <path className="ma-line ma20" d={ma20Path} fill="none" />
            </>
          )}

          <line
            className="last-price-line"
            x1={plotLeft}
            x2={width - plotRight}
            y1={yAt(lastClose)}
            y2={yAt(lastClose)}
          />
          <text className="last-price-label" x={width - plotRight + 8} y={yAt(lastClose) + 5}>
            {formatAxisNumber(lastClose)}
          </text>
          {activePoint && (
            <g className="chart-hover-layer">
              <line className="crosshair" x1={activeX} x2={activeX} y1={plotTop} y2={height - plotBottom} />
              <line className="crosshair" x1={plotLeft} x2={width - plotRight} y1={activeY} y2={activeY} />
              <circle className="hover-point" cx={activeX} cy={activeY} r="5" />
              <text className="hover-axis-label x" x={activeX} y={height - 5}>
                {activePoint.label}
              </text>
              <text className="hover-axis-label y" x={width - plotRight + 8} y={activeY - 8}>
                {formatAxisNumber(activePoint.close)}
              </text>
            </g>
          )}
          <rect
            className="chart-hit-area"
            height={height - plotTop}
            width={width - plotLeft}
            x={plotLeft}
            y={plotTop}
          />
        </svg>
        {activePoint && (
          <div
            className="chart-tooltip"
            style={
              {
                "--tooltip-left": `${(activeX / width) * 100}%`,
                "--tooltip-top": `${Math.max(12, (activeY / height) * 100)}%`,
              } as CSSProperties
            }
          >
            <strong>{activePoint.label}</strong>
            <span>收盘 {formatCurrency(activePoint.close)}</span>
            <span>开高低 {formatCurrency(activePoint.open)} / {formatCurrency(activePoint.high)} / {formatCurrency(activePoint.low)}</span>
            <span>成交 {formatCompactNumber(activePoint.volume)} · 在售 {formatCompactNumber(activePoint.stockCount)}</span>
            <b className={activePoint.changeRate >= 0 ? "positive" : "negative"}>
              涨跌 {formatPercent(activePoint.changeRate)}
            </b>
          </div>
        )}
      </div>
    </div>
  );
}

function makeMovingAveragePath(
  points: ItemVariant["trend"][TrendRange],
  size: number,
  xAt: (index: number) => number,
  yAt: (value: number) => number,
) {
  return points
    .map((_, index) => {
      if (index < size - 1) return "";
      const slice = points.slice(index - size + 1, index + 1);
      const average =
        slice.reduce((total, point) => total + point.close, 0) / slice.length;
      return `${index === size - 1 ? "M" : "L"} ${xAt(index).toFixed(1)} ${yAt(average).toFixed(1)}`;
    })
    .filter(Boolean)
    .join(" ");
}

function makeTicks(min: number, max: number, count: number) {
  const span = Math.max(1, max - min);
  const rawStep = span / Math.max(1, count - 1);
  const magnitude = 10 ** Math.floor(Math.log10(rawStep));
  const normalized = rawStep / magnitude;
  const step =
    normalized <= 1 ? magnitude : normalized <= 2 ? magnitude * 2 : normalized <= 5 ? magnitude * 5 : magnitude * 10;
  const start = Math.floor(min / step) * step;

  return Array.from({ length: count }, (_, index) => start + step * index).filter(
    (tick) => tick <= max + step,
  );
}

function formatAxisNumber(value: number) {
  if (value >= 1000) return value.toLocaleString("zh-CN", { maximumFractionDigits: 0 });
  return value.toFixed(value >= 100 ? 0 : 2);
}

function formatCompactNumber(value: number) {
  if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
  return value.toFixed(0);
}

function PlatformButton({
  label,
  onClick,
  platform,
  price,
}: {
  label: string;
  onClick: (message: string) => void;
  platform?: string;
  price: number;
}) {
  const displayLabel = platform ? `${label} ${formatCurrency(price)}` : label;

  return (
    <button
      className="platform-link"
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        onClick(`${platform ?? label} 详情跳转会在后端接入后开放`);
      }}
    >
      <strong>{displayLabel}</strong>
      {!platform && <small>{formatCurrency(price)}</small>}
    </button>
  );
}

function FilterPanel({
  draftFilters,
  filterSection,
  itemTypeOptions,
  open,
  setDraftFilters,
  setFilterSection,
  setOpen,
  weaponTypeOptions,
  onApply,
  onReset,
}: {
  draftFilters: AdvancedFilters;
  filterSection: FilterSection;
  itemTypeOptions: string[];
  open: boolean;
  setDraftFilters: (value: AdvancedFilters) => void;
  setFilterSection: (value: FilterSection) => void;
  setOpen: (value: boolean) => void;
  weaponTypeOptions: string[];
  onApply: () => void;
  onReset: () => void;
}) {
  if (!open) return null;

  return (
    <div
      className="filter-overlay"
      role="presentation"
      onClick={() => setOpen(false)}
    >
      <section
        aria-label="详细筛选器"
        className="filter-panel"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="filter-panel-head">
          <strong>筛选模板</strong>
          <button type="button" onClick={() => setOpen(false)}>
            关闭
          </button>
        </div>

        <div className="filter-panel-body">
          <div className="filter-main">
            {filterSection === "区间" && (
              <div className="filter-section-body">
                <FilterNumberGroup
                  label="价格"
                  maxKey="maxPrice"
                  maxValue={draftFilters.maxPrice}
                  minKey="minPrice"
                  minValue={draftFilters.minPrice}
                  onChange={setDraftFilters}
                  state={draftFilters}
                />
                <div className="preset-grid">
                  {presetPriceRanges.map((range) => (
                    <button
                      key={range.label}
                      type="button"
                      onClick={() =>
                        setDraftFilters({
                          ...draftFilters,
                          minPrice: range.min,
                          maxPrice: range.max,
                        })
                      }
                    >
                      {range.label}
                    </button>
                  ))}
                </div>
                <FilterNumberGroup
                  label="在售数量 / 日成交"
                  maxKey="maxVolume24h"
                  maxValue={draftFilters.maxVolume24h}
                  minKey="minVolume24h"
                  minValue={draftFilters.minVolume24h}
                  onChange={setDraftFilters}
                  state={draftFilters}
                />
                <FilterNumberGroup
                  label="Steam 折扣"
                  maxKey="maxSteamDiscount"
                  maxValue={draftFilters.maxSteamDiscount}
                  minKey="minSteamDiscount"
                  minValue={draftFilters.minSteamDiscount}
                  onChange={setDraftFilters}
                  state={draftFilters}
                  step={0.01}
                />
                <FilterNumberGroup
                  label="Steam 回收率"
                  maxKey="maxCashoutRate"
                  maxValue={draftFilters.maxCashoutRate}
                  minKey="minCashoutRate"
                  minValue={draftFilters.minCashoutRate}
                  onChange={setDraftFilters}
                  state={draftFilters}
                  step={0.01}
                />
              </div>
            )}

            {filterSection === "类型" && (
              <ChoiceGrid
                options={itemTypeOptions}
                selected={draftFilters.itemTypes}
                    onToggle={(value) =>
                      setDraftFilters({
                        ...draftFilters,
                        itemTypes: toggleValue(draftFilters.itemTypes, value),
                      })
                    }
                  />
            )}

            {filterSection === "外观" && (
              <ChoiceGrid
                options={["崭新出厂", "略有磨损", "久经沙场", "破损不堪", "无磨损"]}
                selected={draftFilters.exteriors}
                onToggle={(value) =>
                  setDraftFilters({
                    ...draftFilters,
                    exteriors: toggleExterior(
                      draftFilters.exteriors,
                      value as ExteriorCondition,
                    ),
                  })
                }
              />
            )}

            {filterSection === "类别" && (
              <ChoiceGrid
                options={weaponTypeOptions}
                selected={draftFilters.weaponTypes}
                    onToggle={(value) =>
                      setDraftFilters({
                        ...draftFilters,
                        weaponTypes: toggleValue(draftFilters.weaponTypes, value),
                      })
                    }
                  />
            )}

            {filterSection === "品质" && (
              <ChoiceGrid
                options={["普通", "StatTrak", "纪念品"]}
                selected={draftFilters.variantKinds}
                onToggle={(value) =>
                  setDraftFilters({
                    ...draftFilters,
                    variantKinds: toggleKind(
                      draftFilters.variantKinds,
                      value as VariantKind,
                    ),
                  })
                }
              />
            )}

            {filterSection === "风险" && (
              <ChoiceGrid
                options={["低", "中", "高"]}
                selected={draftFilters.riskLevels}
                    onToggle={(value) =>
                      setDraftFilters({
                        ...draftFilters,
                        riskLevels: toggleValue(draftFilters.riskLevels, value as "低" | "中" | "高"),
                      })
                    }
                  />
            )}
          </div>

          <aside className="filter-side-tabs" aria-label="筛选分类">
            {filterSections.map((section) => (
              <button
                className={filterSection === section ? "active" : ""}
                key={section}
                type="button"
                onClick={() => setFilterSection(section)}
              >
                {section}
              </button>
            ))}
          </aside>
        </div>

        <div className="filter-panel-foot">
          <button className="ghost" type="button" onClick={onReset}>
            恢复默认
          </button>
          <button className="solid" type="button" onClick={onApply}>
            应用
          </button>
        </div>
      </section>
    </div>
  );
}

function FilterNumberGroup<K extends keyof AdvancedFilters>({
  label,
  maxKey,
  maxValue,
  minKey,
  minValue,
  onChange,
  state,
  step = 1,
}: {
  label: string;
  maxKey: K;
  maxValue: number | null;
  minKey: K;
  minValue: number | null;
  onChange: (value: AdvancedFilters) => void;
  state: AdvancedFilters;
  step?: number;
}) {
  return (
    <div className="filter-number-group">
      <strong>{label}</strong>
      <div className="filter-range-row">
        <input
          placeholder="最小值"
          step={step}
          type="number"
          value={minValue ?? ""}
          onChange={(event) =>
            onChange({
              ...state,
              [minKey]: event.target.value === "" ? null : Number(event.target.value),
            })
          }
        />
        <span>~</span>
        <input
          placeholder="最大值"
          step={step}
          type="number"
          value={maxValue ?? ""}
          onChange={(event) =>
            onChange({
              ...state,
              [maxKey]: event.target.value === "" ? null : Number(event.target.value),
            })
          }
        />
      </div>
    </div>
  );
}

function ChoiceGrid({
  onToggle,
  options,
  selected,
}: {
  onToggle: (value: string) => void;
  options: string[];
  selected: string[];
}) {
  return (
    <div className="preset-grid choice-grid">
      {options.map((option) => (
        <button
          className={selected.includes(option) ? "active" : ""}
          key={option}
          type="button"
          onClick={() => onToggle(option)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

function FloatingCalculator({
  buyPrice,
  cashoutDiscount,
  cashoutFee,
  cashoutResult,
  open,
  rmbBudget,
  setBuyPrice,
  setCashoutDiscount,
  setCashoutFee,
  setOpen,
  setRmbBudget,
  setSteamBalance,
  setSteamFee,
  setSteamSellPrice,
  steamBalance,
  steamFee,
  steamSellPrice,
  topUpResult,
}: {
  buyPrice: number;
  cashoutDiscount: number;
  cashoutFee: number;
  cashoutResult: ReturnType<typeof calculateCashoutValue>;
  open: boolean;
  rmbBudget: number;
  setBuyPrice: (value: number) => void;
  setCashoutDiscount: (value: number) => void;
  setCashoutFee: (value: number) => void;
  setOpen: (value: boolean) => void;
  setRmbBudget: (value: number) => void;
  setSteamBalance: (value: number) => void;
  setSteamFee: (value: number) => void;
  setSteamSellPrice: (value: number) => void;
  steamBalance: number;
  steamFee: number;
  steamSellPrice: number;
  topUpResult: ReturnType<typeof calculateSteamTopUpValue>;
}) {
  return (
    <div className={`floating-calc ${open ? "open" : ""}`}>
      <button className="calc-toggle" type="button" onClick={() => setOpen(!open)}>
        计算器
      </button>
      {open && (
        <div className="calc-window">
          <div className="calc-head">
            <strong>路径估算</strong>
            <button type="button" onClick={() => setOpen(false)}>
              关闭
            </button>
          </div>
          <div className="calc-section">
            <h3>人民币 → Steam</h3>
            <NumberField label="预算" onChange={setRmbBudget} suffix="元" value={rmbBudget} />
            <NumberField label="第三方买入" onChange={setBuyPrice} suffix="元/件" value={buyPrice} />
            <NumberField label="Steam 售价" onChange={setSteamSellPrice} suffix="余额/件" value={steamSellPrice} />
            <NumberField label="Steam 手续费" onChange={setSteamFee} step={0.01} suffix="如 0.15" value={steamFee} />
            <strong>到账 {formatCurrency(topUpResult.steamBalance)} · {formatMultiplier(topUpResult.multiplier)}</strong>
          </div>
          <div className="calc-section">
            <h3>Steam → 人民币</h3>
            <NumberField label="Steam 余额" onChange={setSteamBalance} suffix="余额" value={steamBalance} />
            <NumberField label="回收折扣" onChange={setCashoutDiscount} step={0.01} suffix="如 0.72" value={cashoutDiscount} />
            <NumberField label="平台手续费" onChange={setCashoutFee} step={0.01} suffix="如 0.03" value={cashoutFee} />
            <strong>到手 {formatCurrency(cashoutResult.netValue)} · 损耗 {formatPercent(cashoutResult.lossRate)}</strong>
          </div>
        </div>
      )}
    </div>
  );
}

function NumberField({
  label,
  value,
  onChange,
  step = 1,
  suffix,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  step?: number;
  suffix: string;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        min="0"
        step={step}
        type="number"
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      <small>{suffix}</small>
    </label>
  );
}

function copyItemName(
  item: MarketItem,
  onCopy: (message: string) => void,
) {
  const text = `${item.name} / ${item.englishName} / ${item.exterior}`;

  void navigator.clipboard
    ?.writeText(text)
    .then(() => onCopy("已复制饰品信息"))
    .catch(() => onCopy("复制失败，请检查浏览器权限"));
}

function showToast(
  message: string,
  setToastMessage: (message: string) => void,
) {
  setToastMessage(message);
  window.setTimeout(() => setToastMessage(""), 2200);
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function ScoreBadge({ score }: { score: number }) {
  const tone = score >= 76 ? "good" : score >= 58 ? "medium" : "weak";

  return <span className={`score-badge score-${tone}`}>{formatScore(score)}</span>;
}

function getRiskHeadline(variant: ItemVariant) {
  if (variant.volume7d < 80) return "成交偏少，等待风险更高";
  if (variant.volatility7d >= 0.15) return "波动较大，需要留安全边际";
  if (variant.buySellSpreadRate >= 0.16) return "价差偏宽，进出损耗更明显";
  if (variant.estimatedTimeToSell === "24 小时内") return "成交较快，主要看手续费和价差";
  return "风险来自等待时间和价格变化";
}

function getWatchPoints(variant: ItemVariant, targetMode: TargetMode) {
  const points = [
    `当前外观 7 天成交约 ${variant.volume7d} 件，先判断能否在目标时间卖出。`,
    `买卖盘数量：买单 ${variant.buyOrderCount}，卖单 ${variant.sellOrderCount}，用于观察市场厚度。`,
  ];

  if (targetMode === "topup") {
    points.push("人民币进 Steam 时，优先比较第三方买入价和 Steam 手续费后到账。");
  } else {
    points.push("Steam 回人民币时，重点看 Steam 最低售价与各平台回收价之间的损失。");
  }

  if (variant.volatility7d >= 0.15) {
    points.push("波动较高时，不建议只看当前价格，需要观察小时和日线是否连续跳动。");
  }

  return points;
}

function getTradePath(item: MarketItem, targetMode: TargetMode) {
  const bestBuy = getBestBuyPlatform(item);
  const bestCashout = getBestCashoutPlatform(item);

  if (targetMode === "topup") {
    return {
      buyPlatform: bestBuy.platform,
      buyPrice: bestBuy.buyPrice,
      sellPlatform: "Steam",
      sellPrice: item.steamSellPrice,
      netValue: item.steamExpectedNetPrice,
      netLabel: "Steam 手续费后余额",
      explain: "人民币在第三方平台买入饰品，再到 Steam 出售换成余额。",
    };
  }

  return {
    buyPlatform: "Steam",
    buyPrice: item.steamSellPrice,
    sellPlatform: bestCashout.platform,
    sellPrice: bestCashout.cashoutPrice,
    netValue: bestCashout.cashoutPrice,
    netLabel: "第三方平台回收人民币",
    explain: "Steam 余额在 Steam 市场买入饰品，再到第三方平台卖出回收人民币。",
  };
}

function getSortValue(item: ScoredMarketItem, sortKey: SortKey) {
  if (sortKey === "overallScore") return item.scoreBreakdown.overallScore;
  if (sortKey === "topUpMultiplier") return item.topUpMultiplier;
  if (sortKey === "cashoutRate") return item.cashoutRate;
  if (sortKey === "volume7d") return item.volume7d;
  if (sortKey === "volatility7d") return -item.volatility7d;
  return new Date(item.updatedAt.replace(" ", "T")).getTime();
}

function toggleValue<T extends string>(list: T[], value: T) {
  return list.includes(value)
    ? list.filter((entry) => entry !== value)
    : [...list, value];
}

function toggleExterior(
  list: ExteriorCondition[],
  value: ExteriorCondition,
) {
  return list.includes(value)
    ? list.filter((entry) => entry !== value)
    : [...list, value];
}

function toggleKind(list: VariantKind[], value: VariantKind) {
  return list.includes(value)
    ? list.filter((entry) => entry !== value)
    : [...list, value];
}

export default App;
