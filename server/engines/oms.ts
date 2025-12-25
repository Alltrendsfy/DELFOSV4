import { storage } from "../storage";
import { OrderRequest } from "./risk-engine";

export interface OrderResult {
    orderId: string;
    status: "filled" | "rejected" | "pending";
    message: string;
}

export class OrderManagementSystem {

    /**
     * Places an order. In this V2 Stub, it simply logs the order to the Audit Log
     * and returns a success message. It does NOT connect to a real exchange.
     */
    async placeOrder(order: OrderRequest, adjustedSize: number): Promise<OrderResult> {
        console.log(`[OMS] Placing Order: ${order.direction.toUpperCase()} ${adjustedSize} ${order.symbol} for Campaign ${order.campaignId}`);

        // 1. Create Audit Log
        await storage.createDelfosAuditLog({
            actorType: "system", // System executed the order
            actorId: "OMS_V2",
            action: "ORDER_PLACED",
            targetEntity: `campaign_${order.campaignId}`,
            details: {
                symbol: order.symbol,
                direction: order.direction,
                originalSize: order.size,
                executedSize: adjustedSize,
                price: order.price || "MARKET",
            },
            hash: "PENDING_HASH", // In real system, calculate hash
        });

        // 2. Simulate Execution (Immediate Fill for Stub)
        // In a real system, this would send FIX message to B3

        return {
            orderId: `ord_${Date.now()}`,
            status: "filled",
            message: `Order filled for ${adjustedSize} contracts of ${order.symbol}`,
        };
    }
}

export const oms = new OrderManagementSystem();
