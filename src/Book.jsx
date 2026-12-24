import { Download } from 'lucide-react';
import Seo from './components/Seo';
import Action from './components/Action';
import SitePage, { PageIntro } from './components/SitePage';
import cover from './assets/beyond-good-and-evil-cover.png';

// Reached only through a QR code: nothing links here and search engines are told to skip it.
const seo = (
  <Seo
    title="Beyond Good and Evil | Samuel Bagin"
    description="Stiahni si knihu a pridaj ju do aplikácie Knihy na iPhone."
    path="/kniha"
    robots="noindex,nofollow,noarchive"
    canonical={false}
  />
);

const steps = [
  ['Stiahni knihu', 'Ťukni hore na „Stiahnuť knihu“.'],
  ['Potvrď stiahnutie', 'V okne, ktoré vyskočí, ťukni na Stiahnuť.'],
  ['Otvor Súbory', 'Na iPhone otvor appku Súbory a priečinok Stiahnuté.'],
  ['Otvor knihu', 'Ťukni na súbor beyond-good-and-evil.'],
  ['Pošli do Kníh', 'Ak sa neotvorila v Knihách, ťukni na Zdieľať a vyber Knihy (Books).'],
  ['Hotovo', 'Knihu nájdeš v Knižnici, funguje aj bez internetu.'],
];

export default function Book() {
  return (
    <SitePage seo={seo}>
      <div lang="sk">
        <PageIntro label="Friedrich Nietzsche" title="Beyond Good and Evil">
        </PageIntro>

        <img
          src={cover}
          width="296"
          height="447"
          alt="Ukážka obálky knihy Beyond Good and Evil od Friedricha Nietzscheho"
          className="mb-8 h-auto w-full max-w-[18rem] rounded-lg shadow-lg"
        />

        <Action
          href="/asset/beyondgoodandevil.pdf"
          download="beyond-good-and-evil.pdf"
          type="application/pdf"
          direction={null}
        >
          <Download aria-hidden="true" size={16} />
          Stiahnuť knihu
        </Action>

        <section className="mt-16" aria-labelledby="book-steps">
          <h2 id="book-steps">Ako ju pridať do Kníh na iPhone</h2>
          <ol className="mt-6 max-w-prose">
            {steps.map(([title, text], index) => (
              <li key={title} className="flex gap-4 border-b border-border py-5">
                <span aria-hidden="true" className="grid h-9 w-9 flex-none place-items-center rounded-full bg-foreground font-bold text-background">
                  {index + 1}
                </span>
                <div>
                  <h3 className="font-bold">{title}</h3>
                  <p className="text-muted-foreground">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </SitePage>
  );
}
