"use client";

import { useCallback, useState, useEffect } from "react";
import { parseCurrencyInput, formatInputValue } from "@/lib/format";

interface MoneyInputProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  placeholder?: string;
  optional?: boolean;
  error?: string;
}

export default function MoneyInput({
  label,
  value,
  onChange,
  placeholder = "0.00",
  optional = false,
  error,
}: MoneyInputProps) {
  const [displayValue, setDisplayValue] = useState(formatInputValue(value));
  const [isFocused, setIsFocused] = useState(false);

  // Sync display value when external value changes (and not focused)
  useEffect(() => {
    if (!isFocused) {
      setDisplayValue(formatInputValue(value));
    }
  }, [value, isFocused]);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value;
      setDisplayValue(raw);
      
      // Only allow valid characters
      if (/^[\d.,]*$/.test(raw)) {
        const parsed = parseCurrencyInput(raw);
        if (parsed >= 0) {
          onChange(parsed);
        }
      }
    },
    [onChange]
  );

  const handleBlur = useCallback(() => {
    setIsFocused(false);
    // Format on blur
    const parsed = parseCurrencyInput(displayValue);
    if (parsed >= 0) {
      setDisplayValue(formatInputValue(parsed));
      onChange(parsed);
    } else {
      setDisplayValue(formatInputValue(value));
    }
  }, [displayValue, onChange, value]);

  const handleFocus = useCallback(() => {
    setIsFocused(true);
  }, []);

  return (
    <div className="space-y-1.5">
      <label className="flex items-center gap-2 text-sm font-medium text-fountain-200">
        {label}
        {optional && (
          <span className="text-xs text-fountain-400/60 font-normal">(optional)</span>
        )}
      </label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-fountain-400 font-mono text-sm">
          $
        </span>
        <input
          type="text"
          inputMode="decimal"
          value={displayValue}
          onChange={handleChange}
          onBlur={handleBlur}
          onFocus={handleFocus}
          placeholder={placeholder}
          className={`
            w-full pl-7 pr-4 py-2.5 rounded-lg
            bg-white/5 border transition-all duration-200
            font-mono text-sm text-white placeholder:text-fountain-600
            focus-ring
            ${error 
              ? "border-red-400/50 focus:border-red-400 focus:ring-red-400/30" 
              : "border-white/10 hover:border-white/20"
            }
          `}
        />
      </div>
      {error && (
        <p className="text-xs text-red-400 mt-1">{error}</p>
      )}
    </div>
  );
}

