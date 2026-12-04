import { Sparkles } from 'lucide-react';

type MotivationCardProps = {
  title: string;
  message: string;
  source?: string;
  variant?: 'pink' | 'cream' | 'sage' | 'lavender';
};

export default function MotivationCard({
  title,
  message,
  source,
  variant = 'pink',
}: MotivationCardProps) {
  return (
    <section className={`motivation-card motivation-${variant}`}>
      <div className="motivation-icon" aria-hidden="true">
        <Sparkles size={22} />
      </div>
      <div className="motivation-content">
        <span className="kicker">A little reminder</span>
        <h3>{title}</h3>
        <p>{message}</p>
        {source && <small>{source}</small>}
      </div>
    </section>
  );
}
