export default function Slider({ id, label, value, display = value, min, max, step = 1, disabled, onChange }) {
  const fill = `${((value - min) / (max - min)) * 100}%`;

  return (
    <div className="slider">
      <label htmlFor={id}>{label} <output htmlFor={id}>{display}</output></label>
      <input
        type="range"
        id={id}
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        style={{ "--fill": fill }}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  );
}
