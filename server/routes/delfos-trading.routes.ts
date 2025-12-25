import { Router } from "express";
import { storage } from "../storage";
import { campaignManager } from "../engines/campaign-manager";
import { insertDelfosCampaignSchema } from "@shared/schema";

const router = Router();

// Create Campaign
router.post("/campaigns", async (req, res) => {
    try {
        const campaignData = insertDelfosCampaignSchema.parse(req.body);
        const campaign = await storage.createDelfosCampaign(campaignData);
        res.status(201).json(campaign);
    } catch (error) {
        console.error("Error creating campaign:", error);
        res.status(400).json({ message: "Invalid campaign data" });
    }
});

// Get User Campaigns
router.get("/campaigns", async (req, res) => {
    try {
        // Assuming user ID is available in req.user or similar from auth middleware
        // For now, we might need to pass it or mock it if auth isn't fully set up for this route
        // Let's assume we pass userId as query param for testing if not authenticated
        const userId = req.query.userId as string;
        if (!userId) {
            return res.status(400).json({ message: "UserId required" });
        }
        const campaigns = await storage.getDelfosCampaignsByUser(userId);
        res.json(campaigns);
    } catch (error) {
        console.error("Error fetching campaigns:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});

// Trigger Campaign Cycle (Manual Start/Process)
router.post("/campaigns/:id/process", async (req, res) => {
    try {
        const { id } = req.params;
        const result = await campaignManager.processCycle(id);
        res.json(result);
    } catch (error) {
        console.error("Error processing campaign:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});

// Get Campaign Status
router.get("/campaigns/:id/status", async (req, res) => {
    try {
        const { id } = req.params;
        const campaign = await storage.getDelfosCampaign(id);
        if (!campaign) {
            return res.status(404).json({ message: "Campaign not found" });
        }
        res.json({
            id: campaign.id,
            name: campaign.name,
            status: campaign.status,
            equity: campaign.currentEquity,
            drawdown: campaign.currentDrawdownPct,
        });
    } catch (error) {
        console.error("Error fetching campaign status:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});

export default router;
