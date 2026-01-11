import { clamp } from "./format";

/**
 * Represents a single line item (medication, service, etc.)
 */
export interface LineItem {
  id: string;
  name: string;
  quantity: number;
  unitValue: number;
}

/**
 * Input for the refund calculation
 */
export interface RefundInput {
  subscriptionPrice: number;
  amountPaid: number;
  lineItems: LineItem[];
  adminFee: number;
  notes: string;
}

/**
 * A single breakdown item showing how value was calculated
 */
export interface BreakdownItem {
  description: string;
  value: number;
  type: "item" | "fee" | "subtotal" | "adjustment";
}

/**
 * Output from the refund calculation
 */
export interface RefundOutput {
  totalUsedValue: number;
  refundableAmount: number;
  breakdown: BreakdownItem[];
  timestamp: string;
  input: RefundInput;
}

/**
 * Pure function to calculate refund amount
 * 
 * PLACEHOLDER LOGIC - Edit this function to implement your business rules
 * 
 * Current logic:
 * 1. Calculate total used value from all line items (quantity × unitValue)
 * 2. Add admin fee if present
 * 3. Refundable = amountPaid - totalUsedValue - adminFee
 * 4. Clamp result between 0 and amountPaid
 */
export function calculateRefund(input: RefundInput): RefundOutput {
  const breakdown: BreakdownItem[] = [];
  
  // Calculate value for each line item
  let totalUsedValue = 0;
  
  for (const item of input.lineItems) {
    if (item.quantity > 0 && item.unitValue > 0) {
      const itemTotal = item.quantity * item.unitValue;
      totalUsedValue += itemTotal;
      
      breakdown.push({
        description: `${item.name} (${item.quantity} × $${item.unitValue.toFixed(2)})`,
        value: itemTotal,
        type: "item",
      });
    }
  }
  
  // Add subtotal for items if there are any
  if (breakdown.length > 0) {
    breakdown.push({
      description: "Subtotal (items/services used)",
      value: totalUsedValue,
      type: "subtotal",
    });
  }
  
  // Add admin fee if present
  let totalDeductions = totalUsedValue;
  if (input.adminFee > 0) {
    totalDeductions += input.adminFee;
    breakdown.push({
      description: "Administrative fee",
      value: input.adminFee,
      type: "fee",
    });
  }
  
  // Calculate raw refund
  const rawRefund = input.amountPaid - totalDeductions;
  
  // Clamp refund to valid range (0 to amountPaid)
  const refundableAmount = clamp(rawRefund, 0, input.amountPaid);
  
  // Add adjustment note if clamping occurred
  if (rawRefund !== refundableAmount) {
    breakdown.push({
      description: rawRefund < 0 
        ? "Adjusted (cannot be negative)" 
        : "Adjusted (cannot exceed amount paid)",
      value: refundableAmount - rawRefund,
      type: "adjustment",
    });
  }
  
  return {
    totalUsedValue,
    refundableAmount,
    breakdown,
    timestamp: new Date().toISOString(),
    input,
  };
}

/**
 * Validates the refund input
 * Returns an array of error messages, empty if valid
 */
export function validateRefundInput(input: RefundInput): string[] {
  const errors: string[] = [];
  
  if (input.subscriptionPrice < 0) {
    errors.push("Subscription price cannot be negative");
  }
  
  if (input.amountPaid < 0) {
    errors.push("Amount paid cannot be negative");
  }
  
  if (input.adminFee < 0) {
    errors.push("Admin fee cannot be negative");
  }
  
  for (const item of input.lineItems) {
    if (item.quantity < 0) {
      errors.push(`Quantity for "${item.name || "item"}" cannot be negative`);
    }
    if (item.unitValue < 0) {
      errors.push(`Unit value for "${item.name || "item"}" cannot be negative`);
    }
  }
  
  return errors;
}

/**
 * Creates an empty line item with a unique ID
 */
export function createEmptyLineItem(): LineItem {
  return {
    id: crypto.randomUUID(),
    name: "",
    quantity: 0,
    unitValue: 0,
  };
}

