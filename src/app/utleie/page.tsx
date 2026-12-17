import type { Metadata } from 'next';
import { Apningstider, Fakta, Footer, Forespor, Kalender, Nav, Plantegning, Teknisk } from './deler';
import { BILDER, INTRO, PRISER, PRIS_NOTE } from './innhold';

export const metadata: Metadata = {
  title: 'Leie Bodega – utleie av lokale i Bergen',
  description:
    'Bodega i Kong Oscars gate 23 leies ut til arrangementer. 67 plasser, bar, scene og projektor. Priser, åpningstider og forespørselsskjema.',
  openGraph: { url: '/utleie', title: 'Leie Bodega' },
};

export default function Utleie() {
  return (
    <div className="u-side">
      {/* Neue Haas til kalenderen, fra Adobe Fonts-kitet «Bodega utleie» (xtw6goc,
          låst til bodega.part.no og localhost). React løfter lenkene inn i <head>.
          Bare denne siden laster den. */}
      <link rel="preconnect" href="https://use.typekit.net" crossOrigin="" />
      <link rel="stylesheet" href="https://use.typekit.net/xtw6goc.css" precedence="default" />
      <Nav />

      <div className="u-stripe">
        {BILDER.map(({ src, alt }) => (
          <img key={src} src={src} alt={alt} width={810} height={1012} />
        ))}
      </div>

      <header className="u-hero">
        <h1 className="u-h1">Leie Bodega</h1>
        <p className="u-intro">{INTRO}</p>
      </header>

      {/* Båndene legger seksjonene i et 12-kolonners grid på brede skjermer; under
          1000px stables de som før. */}
      <div className="u-band u-band-fakta">
        <section className="u-seksjon" aria-labelledby="h-pris">
          <h2 className="u-h2" id="h-pris">
            Pris
          </h2>
          <div className="u-priser">
            {PRISER.map(({ pris, tittel, detalj }) => (
              <div className="u-pris" key={pris}>
                <span className="u-pris-tall">{pris}</span>
                <span className="u-pris-tittel">{tittel}</span>
                <span className="u-pris-detalj">{detalj}</span>
              </div>
            ))}
          </div>
          <p className="u-note">{PRIS_NOTE}</p>
        </section>
        <Fakta />
        <Apningstider />
        <Teknisk />
      </div>

      <div className="u-band u-band-skjema">
        <div className="u-kolonne">
          <Kalender />
          <Plantegning />
        </div>
        <Forespor />
      </div>

      <Footer />
    </div>
  );
}
