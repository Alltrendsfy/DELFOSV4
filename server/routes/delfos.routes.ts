import { Router } from "express";
import { storage } from "../storage";
import { insertDelfosFranchiseLeadSchema } from "@shared/schema";
import { z } from "zod";

const router = Router();

// GET /api/delfos/plans
// Public endpoint to fetch active franchise plans
router.get("/plans", async (req, res) => {
    try {
        const plans = await storage.getDelfosPlans();
        res.json(plans);
    } catch (error) {
        console.error("Error fetching plans:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});

// POST /api/delfos/register
// Public endpoint to register a new franchise lead (The Contract)
router.post("/register", async (req, res) => {
    try {
        // Validate input against schema
        const leadData = insertDelfosFranchiseLeadSchema.parse(req.body);

        // Check for duplicates
        const existing = await storage.getDelfosFranchiseLeadByEmail(leadData.email);
        if (existing) {
            return res.status(409).json({ message: "Email already registered" });
        }

        // Create lead
        const lead = await storage.createDelfosFranchiseLead({
            ...leadData,
            ipAddress: req.ip,
            userAgent: req.headers["user-agent"],
            contractAcceptedAt: new Date(), // Hard evidence of acceptance
            // In a real scenario, we would generate the hash here based on the contract content
            contractHash: "SHA256_HASH_OF_CONTRACT_V1",
        });

        // Audit Log
        await storage.createDelfosAuditLog({
            actorType: "franquia", // Potential franchisee
            actorId: "guest", // Not yet a user
            action: "FRANCHISE_REGISTRATION_SUBMITTED",
            targetEntity: `lead_${lead.id}`,
            details: {
                planId: lead.planId,
                email: lead.email,
                ip: req.ip
            },
            hash: "PENDING_HASH_CALCULATION"
        });

        res.status(201).json(lead);
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ message: "Validation Error", errors: error.errors });
        }
        console.error("Error registering lead:", error);
        res.status(500).json({ message: "Internal Server Error" });
    }
});

export default router;
