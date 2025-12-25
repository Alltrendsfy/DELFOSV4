import { storage } from "../storage";
import { DelfosAsset, DelfosMarketData } from "@shared/schema";

export class VolatilityRegimeEngine {
    // Regime thresholds (Annualized Volatility)
    // These should be configurable per asset/cluster in the future
    private static readonly THRESHOLDS = {
        LOW: 0.10, // < 10%
        NORMAL: 0.20, // < 20%
        HIGH: 0.35, // < 35%
        // > 35% is EXTREME
    };

    /**
     * Updates the volatility regime for a specific asset.
     * This should be called periodically (e.g., every 5 minutes).
     */
    async updateRegime(assetId: string): Promise<void> {
        const asset = await this.getAsset(assetId);
        if (!asset) throw new Error(`Asset not found: ${assetId}`);

        // Get last 20 candles for calculation (approx 100 mins on 5m timeframe, or 20 mins on 1m)
        // Ideally we want a longer window, e.g., 20 periods of 1-hour candles
        const candles = await storage.getDelfosMarketData(assetId, 20);

        if (candles.length < 2) {
            console.warn(`Not enough data to calculate volatility for asset ${asset.symbol}`);
            return;
        }

        const volatility = this.calculateVolatility(candles);
        const regime = this.classifyRegime(volatility);

        // Update asset in DB (We need a method for this in storage, or direct DB update)
        // For now, let's assume we have a method or we'll add it.
        // Since we didn't add updateDelfosAsset to storage yet, I will log it for now.
        console.log(`[VRE] Asset: ${asset.symbol}, Vol: ${(volatility * 100).toFixed(2)}%, Regime: ${regime}`);

        // TODO: Implement storage.updateDelfosAssetRegime(assetId, regime, volatility)
    }

    /**
     * Calculates annualized volatility based on log returns.
     */
    calculateVolatility(candles: DelfosMarketData[]): number {
        const returns: number[] = [];

        // Calculate Log Returns: ln(Pt / Pt-1)
        for (let i = 0; i < candles.length - 1; i++) {
            const currentClose = Number(candles[i].close);
            const prevClose = Number(candles[i + 1].close); // candles are desc sorted
            returns.push(Math.log(currentClose / prevClose));
        }

        // Calculate Standard Deviation of Returns
        const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
        const variance = returns.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / returns.length;
        const stdDev = Math.sqrt(variance);

        // Annualize (Assuming 1m candles -> 252 trading days * 24 hours * 60 minutes? 
        // For B3 (approx 8 hours/day): 252 * 8 * 60 = 120,960 periods)
        // Let's assume 1m candles for intraday volatility.
        const ANNUALIZATION_FACTOR = Math.sqrt(252 * 8 * 60);

        return stdDev * ANNUALIZATION_FACTOR;
    }

    classifyRegime(volatility: number): "low" | "normal" | "high" | "extreme" {
        if (volatility < VolatilityRegimeEngine.THRESHOLDS.LOW) return "low";
        if (volatility < VolatilityRegimeEngine.THRESHOLDS.NORMAL) return "normal";
        if (volatility < VolatilityRegimeEngine.THRESHOLDS.HIGH) return "high";
        return "extreme";
    }

    private async getAsset(assetId: string): Promise<DelfosAsset | undefined> {
        const assets = await storage.getDelfosAssets();
        return assets.find((a) => a.id === assetId);
    }
}

export const vre = new VolatilityRegimeEngine();
