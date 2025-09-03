import React from "react";

interface Props {
  label: string;
  type?: string;
  value: string | number;
  onChange: (value: number | string) => void;
  step?: number | string;
  placeholder?: string;
}

export default function InputField({ label, type = "number", value, onChange, step, placeholder }: Props) {
  return (
    <div className="form-control">
      <fieldset className="fieldset gap-1 md:gap-2">
      <legend className="fieldset-legend mb-1 md:mb-2 text-sm md:text-base">{label}</legend>
      <input
        type={type}
        className="input"
        value={value as any}
        step={type === 'number' ? (step ?? '0.01') : undefined}
        placeholder={placeholder}
        onChange={(e) => {
          if (type === 'number') {
            const v = e.target.value;
            onChange(v === '' ? 0 : parseFloat(v));
          } else {
            onChange(e.target.value);
          }
        }}
      />
      </fieldset>
    </div>
  );
}
