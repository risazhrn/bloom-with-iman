import type { PageName } from '../../types';

const PAGE_ART: Partial<Record<PageName, string>> = {
  Home: '/pixel/scene-mosque-scene.webp',
  Calendar: '/pixel/scene-books.webp',
  Worship: '/pixel/ref-cozy.webp',
  Journal: '/pixel/v16/journal-scene.webp',
  Goals: '/pixel/scene-shelf.webp',
  Settings: '/pixel/scene-mosque-scene.webp',
};

type PageIntroProps = {
  page: PageName;
  title: string;
  subtitle: string;
};

export default function PageIntro({ page, title, subtitle }: PageIntroProps) {
  const art = PAGE_ART[page];

  return (
    <section className="page-intro">
      <div className="page-intro-copy">
        <h1>
          {title} <span className="heading-heart" aria-hidden="true">♡</span>
        </h1>
        <p className="script soft">{subtitle}</p>
      </div>
      {art && (
        <div className="page-art-stack" aria-hidden="true">
          <img className="page-art" src={art} alt="" />
        </div>
      )}
    </section>
  );
}
