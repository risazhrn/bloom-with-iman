type DateControlsProps = {
  label: string;
  value: string;
  type?: 'date' | 'month';
  buttonLabel: string;
  onChange: (value: string) => void;
  onButtonClick: () => void;
};

export default function DateControls({
  label,
  value,
  type = 'date',
  buttonLabel,
  onChange,
  onButtonClick,
}: DateControlsProps) {
  return (
    <div className="date-controls">
      <label>
        {label}
        <input
          className="date"
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
      </label>
      <button type="button" className="plain" onClick={onButtonClick}>
        {buttonLabel}
      </button>
    </div>
  );
}
