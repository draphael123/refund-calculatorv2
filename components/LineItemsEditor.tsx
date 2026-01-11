"use client";

import { useCallback } from "react";
import { LineItem, createEmptyLineItem } from "@/lib/refundEngine";
import { formatInputValue, parseCurrencyInput } from "@/lib/format";

interface LineItemsEditorProps {
  items: LineItem[];
  onChange: (items: LineItem[]) => void;
}

export default function LineItemsEditor({ items, onChange }: LineItemsEditorProps) {
  const addItem = useCallback(() => {
    onChange([...items, createEmptyLineItem()]);
  }, [items, onChange]);

  const removeItem = useCallback(
    (id: string) => {
      onChange(items.filter((item) => item.id !== id));
    },
    [items, onChange]
  );

  const updateItem = useCallback(
    (id: string, field: keyof LineItem, value: string | number) => {
      onChange(
        items.map((item) =>
          item.id === id ? { ...item, [field]: value } : item
        )
      );
    },
    [items, onChange]
  );

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-fountain-200">
          Line Items
        </label>
        <button
          type="button"
          onClick={addItem}
          className="
            flex items-center gap-1.5 px-3 py-1.5 rounded-md
            text-xs font-medium text-fountain-950 bg-fountain-400
            hover:bg-fountain-300 active:bg-fountain-500
            transition-colors duration-150
          "
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Add Item
        </button>
      </div>

      {items.length === 0 ? (
        <div className="
          py-8 px-4 rounded-lg border border-dashed border-white/10
          text-center text-sm text-fountain-400
        ">
          No line items yet. Click &quot;Add Item&quot; to add medications or services.
        </div>
      ) : (
        <div className="space-y-2">
          {/* Header row */}
          <div className="grid grid-cols-[1fr,80px,100px,40px] gap-2 px-1 text-xs text-fountain-400 font-medium">
            <span>Name</span>
            <span>Qty</span>
            <span>Unit ($)</span>
            <span></span>
          </div>

          {/* Item rows */}
          {items.map((item) => (
            <LineItemRow
              key={item.id}
              item={item}
              onUpdate={updateItem}
              onRemove={removeItem}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface LineItemRowProps {
  item: LineItem;
  onUpdate: (id: string, field: keyof LineItem, value: string | number) => void;
  onRemove: (id: string) => void;
}

function LineItemRow({ item, onUpdate, onRemove }: LineItemRowProps) {
  return (
    <div className="grid grid-cols-[1fr,80px,100px,40px] gap-2 items-center animate-fade-up">
      {/* Name */}
      <input
        type="text"
        value={item.name}
        onChange={(e) => onUpdate(item.id, "name", e.target.value)}
        placeholder="Item name"
        className="
          w-full px-3 py-2 rounded-md
          bg-white/5 border border-white/10 
          text-sm text-white placeholder:text-fountain-600
          hover:border-white/20 focus-ring
          transition-colors duration-150
        "
      />

      {/* Quantity */}
      <input
        type="number"
        min="0"
        step="1"
        value={item.quantity || ""}
        onChange={(e) => {
          const val = parseInt(e.target.value) || 0;
          if (val >= 0) onUpdate(item.id, "quantity", val);
        }}
        placeholder="0"
        className="
          w-full px-3 py-2 rounded-md text-center
          bg-white/5 border border-white/10 
          font-mono text-sm text-white placeholder:text-fountain-600
          hover:border-white/20 focus-ring
          transition-colors duration-150
        "
      />

      {/* Unit Value */}
      <div className="relative">
        <span className="absolute left-2 top-1/2 -translate-y-1/2 text-fountain-500 font-mono text-xs">
          $
        </span>
        <input
          type="text"
          inputMode="decimal"
          value={item.unitValue ? formatInputValue(item.unitValue) : ""}
          onChange={(e) => {
            const parsed = parseCurrencyInput(e.target.value);
            if (parsed >= 0) onUpdate(item.id, "unitValue", parsed);
          }}
          placeholder="0.00"
          className="
            w-full pl-5 pr-2 py-2 rounded-md
            bg-white/5 border border-white/10 
            font-mono text-sm text-white placeholder:text-fountain-600
            hover:border-white/20 focus-ring
            transition-colors duration-150
          "
        />
      </div>

      {/* Remove button */}
      <button
        type="button"
        onClick={() => onRemove(item.id)}
        className="
          p-2 rounded-md text-fountain-400
          hover:text-red-400 hover:bg-red-400/10
          transition-colors duration-150
        "
        aria-label="Remove item"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}

