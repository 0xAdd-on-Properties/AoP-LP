import StandardNavbar from './StandardNavbar';
import Footer from './Footer';

export type LegalSection = { heading: string; body: string[] };

export default function LegalPage({
  title,
  updated,
  intro,
  sections,
}: {
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
}) {
  return (
    <div className="min-h-screen bg-[#f5f5f7]">
      <StandardNavbar />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-28 sm:pt-32 pb-16">
        <p className="text-sm font-medium text-emerald-600 mb-3">Legal</p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#1d1d1f] mb-2 tracking-tight">{title}</h1>
        <p className="text-sm text-[#86868b] mb-6">Last updated {updated}</p>
        <p className="text-lg text-[#6e6e73] leading-relaxed mb-10">{intro}</p>
        <div className="space-y-8">
          {sections.map((s) => (
            <section key={s.heading}>
              <h2 className="text-xl font-bold text-[#1d1d1f] mb-2">{s.heading}</h2>
              <div className="space-y-3">
                {s.body.map((p, i) => (
                  <p key={i} className="text-[#424245] leading-relaxed">{p}</p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
