"use client";

import { useState, useCallback, useMemo } from "react";
import MoneyInput from "@/components/MoneyInput";
import LineItemsEditor from "@/components/LineItemsEditor";
import {
  LineItem,
  RefundInput,
  RefundOutput,
  calculateRefund,
  validateRefundInput,
  createEmptyLineItem,
} from "@/lib/refundEngine";
import { formatCurrency } from "@/lib/format";

export default function Home() {
  // Form state
  const [subscriptionPrice, setSubscriptionPrice] = useState<number>(0);
  const [amountPaid, setAmountPaid] = useState<number>(0);
  const [lineItems, setLineItems] = useState<LineItem[]>([createEmptyLineItem()]);
  const [adminFee, setAdminFee] = useState<number>(0);
  const [notes, setNotes] = useState<string>("");

  // UI state
  const [result, setResult] = useState<RefundOutput | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  // Build input object
  const input: RefundInput = useMemo(
    () => ({
      subscriptionPrice,
      amountPaid,
      lineItems,
      adminFee,
      notes,
    }),
    [subscriptionPrice, amountPaid, lineItems, adminFee, notes]
  );

  // Calculate refund
  const handleCalculate = useCallback(() => {
    const validationErrors = validateRefundInput(input);
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      setResult(null);
      return;
    }

    setErrors([]);
    const output = calculateRefund(input);
    setResult(output);
  }, [input]);

  // Export to JSON
  const handleExport = useCallback(async () => {
    if (!result) return;

    const payload = JSON.stringify(result, null, 2);
    
    try {
      await navigator.clipboard.writeText(payload);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  }, [result]);

  // Reset form
  const handleReset = useCallback(() => {
    setSubscriptionPrice(0);
    setAmountPaid(0);
    setLineItems([createEmptyLineItem()]);
    setAdminFee(0);
    setNotes("");
    setResult(null);
    setErrors([]);
  }, []);

  return (
    <main className="min-h-screen py-8 px-4 pattern-overlay">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <header className="text-center mb-10">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-fountain-400 to-fountain-600 flex items-center justify-center shadow-lg shadow-fountain-500/20">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold tracking-tight">
              <span className="text-fountain-300">Fountain</span>
              <span className="text-white/40 mx-2">—</span>
              <span className="text-white">Refund Calculator</span>
              <span className="text-fountain-500 ml-2 text-lg font-medium">V2</span>
            </h1>
          </div>
          <p className="text-fountain-300/70 text-sm max-w-md mx-auto">
            Calculate refunds with precision. Enter subscription details and line items below.
          </p>
        </header>

        {/* Main Content */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Input Panel */}
          <section className="glass-panel rounded-2xl p-6 space-y-6">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <span className="w-6 h-6 rounded-md bg-fountain-500/20 flex items-center justify-center text-fountain-400 text-xs font-bold">1</span>
              Input Details
            </h2>

            {/* Subscription & Payment */}
            <div className="grid sm:grid-cols-2 gap-4">
              <MoneyInput
                label="Subscription Price"
                value={subscriptionPrice}
                onChange={setSubscriptionPrice}
                placeholder="99.00"
              />
              <MoneyInput
                label="Amount Paid"
                value={amountPaid}
                onChange={setAmountPaid}
                placeholder="99.00"
              />
            </div>

            {/* Line Items */}
            <LineItemsEditor items={lineItems} onChange={setLineItems} />

            {/* Admin Fee */}
            <MoneyInput
              label="Administrative Fee"
              value={adminFee}
              onChange={setAdminFee}
              placeholder="0.00"
              optional
            />

            {/* Notes */}
            <div className="space-y-1.5">
              <label className="flex items-center gap-2 text-sm font-medium text-fountain-200">
                Notes
                <span className="text-xs text-fountain-400/60 font-normal">(optional)</span>
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Additional notes about this refund..."
                rows={3}
                className="
                  w-full px-4 py-2.5 rounded-lg resize-none
                  bg-white/5 border border-white/10 
                  text-sm text-white placeholder:text-fountain-600
                  hover:border-white/20 focus-ring
                  transition-colors duration-150
                "
              />
            </div>

            {/* Errors */}
            {errors.length > 0 && (
              <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20">
                <h4 className="text-sm font-medium text-red-400 mb-2">Validation Errors</h4>
                <ul className="list-disc list-inside space-y-1">
                  {errors.map((err, i) => (
                    <li key={i} className="text-xs text-red-300/80">{err}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <button
                onClick={handleCalculate}
                className="
                  flex-1 py-3 px-6 rounded-xl font-semibold text-sm
                  bg-gradient-to-r from-fountain-500 to-fountain-400
                  text-fountain-950 shadow-lg shadow-fountain-500/25
                  hover:shadow-fountain-500/40 hover:from-fountain-400 hover:to-fountain-300
                  active:scale-[0.98] transition-all duration-200
                "
              >
                Calculate Refund
              </button>
              <button
                onClick={handleReset}
                className="
                  py-3 px-5 rounded-xl font-medium text-sm
                  bg-white/5 border border-white/10 text-fountain-300
                  hover:bg-white/10 hover:border-white/20
                  active:scale-[0.98] transition-all duration-200
                "
              >
                Reset
              </button>
            </div>
          </section>

          {/* Results Panel */}
          <section className="glass-panel rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2 mb-6">
              <span className="w-6 h-6 rounded-md bg-fountain-500/20 flex items-center justify-center text-fountain-400 text-xs font-bold">2</span>
              Results
            </h2>

            {!result ? (
              <div className="flex flex-col items-center justify-center h-64 text-center">
                <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4">
                  <svg className="w-8 h-8 text-fountain-500/50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                </div>
                <p className="text-fountain-400 text-sm">
                  Enter details and click Calculate to see results
                </p>
              </div>
            ) : (
              <div className="space-y-6 animate-fade-up">
                {/* Main Result */}
                <div className="gradient-border rounded-xl">
                  <div className="bg-fountain-950/80 rounded-xl p-6 text-center">
                    <p className="text-xs uppercase tracking-wider text-fountain-400 mb-1">
                      Refundable Amount
                    </p>
                    <p className="text-4xl font-bold text-white font-mono">
                      {formatCurrency(result.refundableAmount)}
                    </p>
                  </div>
                </div>

                {/* Summary Stats */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-4 rounded-xl bg-white/5">
                    <p className="text-xs text-fountain-400 mb-1">Amount Paid</p>
                    <p className="text-lg font-semibold text-white font-mono">
                      {formatCurrency(result.input.amountPaid)}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-white/5">
                    <p className="text-xs text-fountain-400 mb-1">Total Used Value</p>
                    <p className="text-lg font-semibold text-white font-mono">
                      {formatCurrency(result.totalUsedValue)}
                    </p>
                  </div>
                </div>

                {/* Breakdown */}
                {result.breakdown.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="text-sm font-medium text-fountain-200">Breakdown</h3>
                    <div className="space-y-1.5">
                      {result.breakdown.map((item, i) => (
                        <div
                          key={i}
                          className={`
                            flex justify-between items-center py-2 px-3 rounded-lg text-sm
                            ${item.type === "subtotal" ? "bg-fountain-500/10 border border-fountain-500/20" : ""}
                            ${item.type === "fee" ? "bg-sand-500/10" : ""}
                            ${item.type === "adjustment" ? "bg-amber-500/10" : ""}
                            ${item.type === "item" ? "bg-white/5" : ""}
                          `}
                        >
                          <span className={`
                            ${item.type === "subtotal" ? "text-fountain-300 font-medium" : ""}
                            ${item.type === "fee" ? "text-sand-300" : ""}
                            ${item.type === "adjustment" ? "text-amber-300" : ""}
                            ${item.type === "item" ? "text-white/70" : ""}
                          `}>
                            {item.description}
                          </span>
                          <span className={`font-mono ${
                            item.type === "subtotal" ? "text-fountain-300" :
                            item.type === "adjustment" ? "text-amber-300" :
                            "text-white"
                          }`}>
                            {item.value >= 0 ? "" : "-"}
                            {formatCurrency(Math.abs(item.value))}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Notes */}
                {result.input.notes && (
                  <div className="p-4 rounded-xl bg-white/5">
                    <p className="text-xs text-fountain-400 mb-1">Notes</p>
                    <p className="text-sm text-white/80">{result.input.notes}</p>
                  </div>
                )}

                {/* Export Button */}
                <button
                  onClick={handleExport}
                  className="
                    w-full py-3 px-4 rounded-xl font-medium text-sm
                    bg-white/5 border border-white/10 text-fountain-300
                    hover:bg-white/10 hover:border-white/20
                    active:scale-[0.98] transition-all duration-200
                    flex items-center justify-center gap-2
                  "
                >
                  {copied ? (
                    <>
                      <svg className="w-4 h-4 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                      <span className="text-green-400">Copied to Clipboard!</span>
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                      Export JSON
                    </>
                  )}
                </button>

                {/* Timestamp */}
                <p className="text-xs text-fountain-500 text-center">
                  Calculated at {new Date(result.timestamp).toLocaleString()}
                </p>
              </div>
            )}
          </section>
        </div>

        {/* Footer */}
        <footer className="mt-10 text-center text-xs text-fountain-500/50">
          Fountain Refund Calculator V2 • All calculations are client-side
        </footer>
      </div>
    </main>
  );
}

