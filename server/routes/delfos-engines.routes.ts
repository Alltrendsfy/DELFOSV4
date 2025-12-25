import { Router } from "express";
import { storage } from "../storage";
import { marketDataService } from "../engines/market-data";
import { vre } from "../engines/vre";
import { oe } from "../engines/oe";

import { z } from "zod";

const router = Router();

const triggerEngineSchema = z.object({
    symbol: z.string().optional(),
    regime: z.enum(["low", "normal", "high", "extreme"]).optional(),
});

// Market Data Endpoints
router.get("/market-data/:symbol", async (req, res) => {
    try {
        const { symbol } = req.params;
        const limit = req.query.limit ? parseInt(req.query.limit as string) : 100;

        const asset = await storage.getDelfosAssetBySymbol(symbol.toUpperCase());
        if (!asset) {
            return res.status(404).json({ message: "Asset not found" });
        }

        const data = await storage.getDelfosMarketData(asset.id, limit);
        res.json(data);
    } catch (error) {
        console.error("Error fetching market data:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});

// Regime Endpoints
router.get("/regime/:symbol", async (req, res) => {
    try {
        const { symbol } = req.params;
        const asset = await storage.getDelfosAssetBySymbol(symbol.toUpperCase());
        if (!asset) {
            return res.status(404).json({ message: "Asset not found" });
        }

        res.json({
            symbol: asset.symbol,
            regime: asset.currentRegime,
            volatility: asset.currentVolatility,
            lastUpdate: asset.lastRegimeUpdate,
        });
    } catch (error) {
        console.error("Error fetching regime:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});

// Opportunity Endpoints
router.get("/opportunities", async (req, res) => {
    try {
        const opportunities = await oe.findOpportunities();
        res.json(opportunities);
    } catch (error) {
        console.error("Error fetching opportunities:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});

// Engine Trigger (For Testing/Simulation)
router.post("/engines/trigger", async (req, res) => {
    try {
        const { symbol, regime } = triggerEngineSchema.parse(req.body);

        // 1. Get Asset
        const asset = await storage.getDelfosAssetBySymbol(symbol ? symbol.toUpperCase() : "WIN");
        if (!asset) {
            // If no asset, maybe seed one? For now error.
            return res.status(404).json({ message: "Asset not found (Seed assets first)" });
        }

        // 2. Generate Mock Data
        await marketDataService.generateMockCandle(asset.id, regime || "normal");

        // 3. Update Regime (VRE)
        await vre.updateRegime(asset.id);

        // 4. Check Opportunities (OE)
        const opportunities = await oe.findOpportunities();

        res.json({
            message: "Engine cycle completed",
            asset: asset.symbol,
            generatedRegime: regime || "normal",
            opportunities,
        });
    } catch (error) {
        console.error("Error triggering engines:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});

export default router;
