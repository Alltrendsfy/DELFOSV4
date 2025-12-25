import { storage } from "../storage";
import { DelfosAsset, DelfosMarketData, InsertDelfosMarketData } from "@shared/schema";

export class MarketDataService {
    // Mock generation parameters
    private static readonly VOLATILITY_MULTIPLIERS = {
        low: 0.005, // 0.5% daily range
        normal: 0.015, // 1.5% daily range
        high: 0.03, // 3.0% daily range
        extreme: 0.06, // 6.0% daily range
    };

    /**
     * Generates a mock candle for an asset based on a target regime.
     * This is used for testing the VRE (Volatility Regime Engine).
     */
    async generateMockCandle(
        assetId: string,
        regime: "low" | "normal" | "high" | "extreme" = "normal"
    ): Promise<DelfosMarketData> {
        const asset = await this.getAsset(assetId);
        if (!asset) throw new Error(`Asset not found: ${assetId}`);

        const lastCandles = await storage.getDelfosMarketData(assetId, 1);
        const lastClose = lastCandles.length > 0 ? Number(lastCandles[0].close) : 100000; // Default start for WIN/WDO

        const volatility = MarketDataService.VOLATILITY_MULTIPLIERS[regime];
        const change = lastClose * volatility * (Math.random() - 0.5); // Random walk

        const close = lastClose + change;
        const open = lastClose;
        const high = Math.max(open, close) + (Math.abs(change) * 0.2);
        const low = Math.min(open, close) - (Math.abs(change) * 0.2);
        const volume = Math.floor(Math.random() * 10000) + 1000;

        const candle: InsertDelfosMarketData = {
            assetId,
            timestamp: new Date(),
            open: open.toFixed(2),
            high: high.toFixed(2),
            low: low.toFixed(2),
            close: close.toFixed(2),
            volume: volume.toFixed(2),
            timeframe: "1m",
        };

        return await storage.createDelfosMarketData(candle);
    }

    private async getAsset(assetId: string): Promise<DelfosAsset | undefined> {
        // In a real scenario, we might cache this
        const assets = await storage.getDelfosAssets();
        return assets.find((a) => a.id === assetId);
    }
}

export const marketDataService = new MarketDataService();
