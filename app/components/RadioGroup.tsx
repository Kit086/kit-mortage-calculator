import React from "react";

interface Option { value: string; label: string }
interface Props {
  label: string;
  name: string;
  options: Option[];
  selected: string;
  onChange: (value: string) => void;
}

export default function RadioGroup({ label, name, options, selected, onChange }: Props) {
  return (
    <div className="form-control">
      <fieldset className="fieldset">
      <legend className="fieldset-legend">{label}</legend>
      <div className="join">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            className={`btn join-item ${selected === o.value ? 'btn-primary' : ''}`}
            onClick={() => onChange(o.value)}
          >{o.label}</button>
        ))}
      </div>
      </fieldset>
    </div>
  );
}
