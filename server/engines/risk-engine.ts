import { DelfosAsset, DelfosCampaign } from "@shared/schema";

export interface OrderRequest {
    campaignId: string;
    assetId: string;
    symbol: string;
    direction: "long" | "short";
    size: number; // Number of contracts
    price?: number; // Limit price (optional)
}

export interface RiskCheckResult {
    approved: boolean;
    adjustedSize: number;
    reason?: string;
}

export class RiskEngine {

    // Hard Limits
    private static readonly MAX_DRAWDOWN_PCT = 15.0; // 15% Max Drawdown allowed
    private static readonly MAX_LEVERAGE = 5.0; // 5x Leverage max

    /**
     * Validates if an order can be placed for a specific campaign and asset.
     * Applies Circuit Breakers and Risk Budget Multiplier (RBM).
     */
    checkRisk(order: OrderRequest, campaign: DelfosCampaign, asset: DelfosAsset): RiskCheckResult {
        // 1. Circuit Breaker: Asset Regime
        if (asset.currentRegime === "extreme") {
            return {
                approved: false,
                adjustedSize: 0,
                reason: "CIRCUIT BREAKER: Asset is in EXTREME volatility regime.",
            };
        }

        // 2. Circuit Breaker: Campaign Drawdown
        const currentDrawdown = Number(campaign.currentDrawdownPct || 0);
        if (currentDrawdown >= RiskEngine.MAX_DRAWDOWN_PCT) {
            return {
                approved: false,
                adjustedSize: 0,
                reason: `CIRCUIT BREAKER: Campaign Max Drawdown hit (${currentDrawdown}%).`,
            };
        }

        // 3. Risk Budget Multiplier (RBM)
        // As drawdown increases, reduce position size linearly.
        // RBM = 1 - (CurrentDD / MaxDD)
        // If DD is 0%, RBM = 1 (100% size)
        // If DD is 7.5% (half of 15%), RBM = 0.5 (50% size)
        let rbm = 1 - (currentDrawdown / RiskEngine.MAX_DRAWDOWN_PCT);
        rbm = Math.max(0, Math.min(1, rbm)); // Clamp between 0 and 1

        if (rbm < 0.1) {
            return {
                approved: false,
                adjustedSize: 0,
                reason: "RBM too low to trade (Campaign is near max drawdown).",
            };
        }

        // 4. Calculate Adjusted Size
        let adjustedSize = Math.floor(order.size * rbm);

        // Ensure minimum size (1 contract)
        if (adjustedSize < 1) {
            return {
                approved: false,
                adjustedSize: 0,
                reason: "Adjusted size below minimum (1 contract).",
            };
        }

        return {
            approved: true,
            adjustedSize,
            reason: rbm < 1 ? `Size reduced by RBM (Drawdown: ${currentDrawdown}%)` : "Approved",
        };
    }
}

export const riskEngine = new RiskEngine();
