import { storage } from "../storage";
import { DelfosAsset } from "@shared/schema";

export interface Opportunity {
    assetId: string;
    symbol: string;
    score: number; // 0-100
    direction: "long" | "short" | "neutral";
    reason: string;
}

export class OpportunityEngine {

    /**
     * Scans all active assets and returns a list of trading opportunities.
     */
    async findOpportunities(): Promise<Opportunity[]> {
        const assets = await storage.getDelfosAssets();
        const opportunities: Opportunity[] = [];

        for (const asset of assets) {
            const opportunity = this.analyzeAsset(asset);
            if (opportunity.score >= 70) { // Minimum score threshold
                opportunities.push(opportunity);
            }
        }

        return opportunities.sort((a, b) => b.score - a.score);
    }

    /**
     * Analyzes a single asset to generate an opportunity score.
     * Logic depends heavily on the current Volatility Regime.
     */
    private analyzeAsset(asset: DelfosAsset): Opportunity {
        const regime = asset.currentRegime || "normal";
        let score = 50; // Base score
        let direction: "long" | "short" | "neutral" = "neutral";
        let reason = `Regime is ${regime}`;

        // Simple Logic for V2 Prototype:
        // LOW Volatility -> Mean Reversion (Neutral/Low Score) or Breakout Prep
        // NORMAL Volatility -> Trend Following (High Score)
        // HIGH Volatility -> Short Selling / Defensive (High Score for Short)
        // EXTREME Volatility -> Cash / No Trade (Low Score)

        switch (regime) {
            case "low":
                score = 40;
                direction = "neutral";
                reason = "Volatility too low for significant moves.";
                break;
            case "normal":
                score = 85;
                direction = "long"; // Bias towards long in normal markets (simplification)
                reason = "Healthy volatility, good for trend following.";
                break;
            case "high":
                score = 80;
                direction = "short"; // Bias towards short in high vol
                reason = "High volatility, potential for downside corrections.";
                break;
            case "extreme":
                score = 10;
                direction = "neutral";
                reason = "EXTREME VOLATILITY - CIRCUIT BREAKER RISK.";
                break;
        }

        // Adjust score based on recent volatility trend if available (mock logic)
        // In a real engine, we'd check technical indicators here (RSI, MACD, etc.)

        return {
            assetId: asset.id,
            symbol: asset.symbol,
            score,
            direction,
            reason,
        };
    }
}

export const oe = new OpportunityEngine();
