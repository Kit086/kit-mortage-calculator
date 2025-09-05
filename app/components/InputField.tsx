import React, { useState, useEffect } from "react";

interface Props {
  label: string;
  type?: string;
  value: string | number;
  onChange: (value: number | string) => void;
  step?: number | string;
  placeholder?: string;
}

export default function InputField({ label, type = "number", value, onChange, step, placeholder }: Props) {
  const [localValue, setLocalValue] = useState(String(value));

  useEffect(() => {
    setLocalValue(String(value));
  }, [value]);

  return (
    <div className="form-control">
      <fieldset className="fieldset gap-1 md:gap-2">
      <legend className="fieldset-legend mb-1 md:mb-2 text-sm md:text-base">{label}</legend>
      <input
        type={type}
        className="input"
        value={localValue}
        step={type === 'number' ? (step ?? '0.01') : undefined}
        placeholder={placeholder}
        onChange={(e) => {
          const v = e.target.value;
          setLocalValue(v);
          if (type === 'number') {
            if (v === '') {
              // Do not update when empty
            } else {
              const num = parseFloat(v);
              if (!isNaN(num)) {
                onChange(num);
              }
            }
          } else {
            onChange(e.target.value);
          }
        }}
      />
      </fieldset>
    </div>
  );
}
