import { storage } from "../storage";
import { marketDataService } from "./market-data";
import { vre } from "./vre";
import { oe } from "./oe";
import { riskEngine, OrderRequest } from "./risk-engine";
import { oms } from "./oms";
import { DelfosCampaign } from "@shared/schema";

export class CampaignManager {

    /**
     * Main Cycle: Data -> VRE -> OE -> Allocation -> Risk -> Execution
     * This would typically run every minute via a cron job or scheduler.
     */
    async processCycle(campaignId: string): Promise<any> {
        // 1. Load Campaign
        const campaign = await this.getCampaign(campaignId);
        if (!campaign) throw new Error("Campaign not found");
        if (campaign.status !== "active") return { message: "Campaign not active" };

        // 2. Update Market Data & Regimes (for all assets in plan)
        // For prototype, we'll just trigger updates for a few key assets
        const assets = await storage.getDelfosAssets();
        for (const asset of assets) {
            // In real system, data comes from websocket. Here we mock it if needed or assume it's there.
            // Let's assume data is fresh or we trigger a mock update
            // await marketDataService.generateMockCandle(asset.id); 

            await vre.updateRegime(asset.id);
        }

        // 3. Find Opportunities
        const opportunities = await oe.findOpportunities();
        const results = [];

        // 4. Allocate & Execute
        for (const opp of opportunities) {
            // Simple Allocation Logic:
            // If score > 80, allocate 10 contracts
            // If score > 70, allocate 5 contracts
            let size = opp.score > 80 ? 10 : 5;

            const asset = assets.find(a => a.id === opp.assetId);
            if (!asset) continue;

            const orderRequest: OrderRequest = {
                campaignId: campaign.id,
                assetId: asset.id,
                symbol: asset.symbol,
                direction: opp.direction as "long" | "short",
                size: size,
            };

            // 5. Risk Check
            const riskResult = riskEngine.checkRisk(orderRequest, campaign, asset);

            if (riskResult.approved) {
                // 6. Execute via OMS
                const execution = await oms.placeOrder(orderRequest, riskResult.adjustedSize);
                results.push({
                    symbol: asset.symbol,
                    action: "EXECUTED",
                    details: execution,
                });
            } else {
                results.push({
                    symbol: asset.symbol,
                    action: "REJECTED",
                    reason: riskResult.reason,
                });
            }
        }

        return {
            campaign: campaign.name,
            opportunitiesFound: opportunities.length,
            actions: results,
        };
    }

    private async getCampaign(id: string): Promise<DelfosCampaign | undefined> {
        // We need a method to get campaign by ID. 
        // Assuming storage has it or we add it.
        // For now, let's assume we can query it directly via db or add method.
        // I'll add getDelfosCampaign to storage next.
        return await storage.getDelfosCampaign(id);
    }
}

export const campaignManager = new CampaignManager();
