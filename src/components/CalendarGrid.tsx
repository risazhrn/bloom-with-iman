type CalendarGridProps = {
  month: string;
  today: string;
  selected: string;
  onSelect: (date: string) => void;
  describe: (date: string) => { label: string; marks: string[] };
  mini?: boolean;
};

export default function CalendarGrid({
  month,
  today,
  selected,
  onSelect,
  describe,
  mini = false,
}: CalendarGridProps) {
  const firstDay = new Date(`${month}-01T12:00:00`);
  const offset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(firstDay.getFullYear(), firstDay.getMonth() + 1, 0).getDate();

  return (
    <div className={`calendar ${mini ? 'calendar-mini' : ''}`}>
      {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((day) => (
        <small key={day}>{day}</small>
      ))}
      {Array.from({ length: Math.ceil((offset + daysInMonth) / 7) * 7 }, (_, index) => {
        const day = index - offset + 1;
        if (day < 1 || day > daysInMonth) {
          return <div className="calendar-empty" key={`empty-${index}`} aria-hidden="true" />;
        }

        const date = `${month}-${String(day).padStart(2, '0')}`;
        const info = describe(date);
        const isToday = date === today;
        const isSelected = date === selected;

        return (
          <button
            type="button"
            key={date}
            className={[
              isSelected ? 'selected' : '',
              isToday ? 'today' : '',
              info.marks.length > 0 ? 'has-entry' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            aria-label={info.label}
            aria-current={isToday ? 'date' : undefined}
            aria-pressed={isSelected}
            onClick={() => onSelect(date)}
          >
            <strong>{day}</strong>
            {!mini && <small className="calendar-marks">{info.marks.map(mark => <span key={mark} data-mark={mark}>{mark}</span>)}</small>}
          </button>
        );
      })}
    </div>
  );
}
