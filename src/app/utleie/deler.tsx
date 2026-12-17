import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import Link from 'next/link';
import {
  APNINGSTIDER,
  APNINGSTIDER_NOTE,
  FAKTA,
  KALENDER_NOTE,
  PLANTEGNING_ALT,
  PLANTEGNING_NOTE,
  TEKNISK,
  TEKNISK_NOTE,
} from './innhold';
import { KART, hentProgram, iDag, lagManed } from '../kalender';
import Ledig from './ledig';
import PlanPunkter from './plan-punkter';
import Skjema from './skjema';

export function Nav() {
  return (
    <nav>
      <Link href="/" className="nav-logo u-tilbake">
        ← Bodega
      </Link>
      <span className="nav-address">Utleie</span>
    </nav>
  );
}

export function Fakta() {
  return (
    <section className="u-seksjon" aria-labelledby="h-fakta">
      <h2 className="u-h2" id="h-fakta">
        Det praktiske
      </h2>
      <dl className="u-liste">
        {FAKTA.map(({ label, verdi }) => (
          <div className="u-linje" key={label}>
            <dt>{label}</dt>
            <dd>{verdi}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

// SVG-en skrives rett inn i siden i stedet for å lastes som <img>. Et <img> er sin
// egen lille verden: den når hverken Neureal eller sidens farger, så teksten i
// tegningen måtte vært outlinet og streken farget på forhånd. Inline arver den begge.
// Lesingen skjer under bygget — /utleie er en statisk side.
function lesPlantegning() {
  try {
    return readFileSync(join(process.cwd(), 'public/plantegning.svg'), 'utf8');
  } catch {
    // Fila er ikke lagt inn ennå. Da hopper seksjonen over seg selv.
    return null;
  }
}

export function Plantegning() {
  const svg = lesPlantegning();
  if (!svg) return null;
  return (
    <section className="u-seksjon" aria-labelledby="h-plan">
      <h2 className="u-h2" id="h-plan">
        Plantegning
      </h2>
      <div className="u-plan">
        <div role="img" aria-label={PLANTEGNING_ALT} dangerouslySetInnerHTML={{ __html: svg }} />
        <PlanPunkter />
      </div>
      <p className="u-note">{PLANTEGNING_NOTE}</p>
    </section>
  );
}

export function Teknisk() {
  return (
    <section className="u-seksjon" aria-labelledby="h-teknisk">
      <h2 className="u-h2" id="h-teknisk">
        Teknisk
      </h2>
      <ul className="u-tags">
        {TEKNISK.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      <p className="u-note">{TEKNISK_NOTE}</p>
    </section>
  );
}

export function Apningstider() {
  return (
    <section className="u-seksjon" aria-labelledby="h-tider">
      <h2 className="u-h2" id="h-tider">
        Åpningstider
      </h2>
      <dl className="u-liste">
        {APNINGSTIDER.map(({ dag, tid }) => (
          <div className="u-linje" key={dag}>
            <dt>{dag}</dt>
            <dd>{tid}</dd>
          </div>
        ))}
      </dl>
      <p className="u-note">{APNINGSTIDER_NOTE}</p>
    </section>
  );
}

// Fra inneværende måned og et halvt år fram, også måneder uten noe i — en tom
// måned er nettopp den som er ledig.
const MANEDER_FRAM = 6;

export async function Kalender() {
  const program = await hentProgram(undefined, true);
  const dag = iDag();
  const [y, m] = dag.split('-').map(Number);
  const maneder = Array.from({ length: MANEDER_FRAM }, (_, i) => {
    const d = new Date(Date.UTC(y, m - 1 + i, 1));
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
    return program?.find((p) => p.key === key) ?? lagManed(key);
  });
  return (
    <section className="u-seksjon" aria-labelledby="h-ledig">
      <h2 className="u-h2" id="h-ledig">
        Ledige datoer
      </h2>
      {program ? (
        <Ledig maneder={maneder} iDag={dag} />
      ) : (
        <p className="u-note u-note-over">Klarte ikke hente kalenderen akkurat nå.</p>
      )}
      <p className="u-note">{KALENDER_NOTE}</p>
    </section>
  );
}

export function Forespor() {
  return (
    <section className="u-seksjon" aria-labelledby="h-skjema">
      <h2 className="u-h2" id="h-skjema">
        Send en forespørsel
      </h2>
      <p className="u-note u-note-over">
        Fyll ut det dere vet, og omtrent når dere vil starte og slutte. Er dere
        usikre på dato eller opplegg, skriv det – vi finner ut av det sammen.
      </p>
      <Skjema />
    </section>
  );
}

export function Footer() {
  return (
    <footer className="u-footer">
      <div className="footer-lease footer-left">
        <a href={KART} target="_blank" rel="noopener noreferrer" className="footer-link">
          Kong Oscars gate{'\u00a0'}23, 5017{'\u00a0'}Bergen
        </a>
        <a href="mailto:bodega@part.no?subject=Leie%20av%20Bodega" className="footer-link">
          bodega@part.no
        </a>
      </div>
      <div className="footer-lease">
        <a
          href="https://instagram.com/bodega.part.no"
          target="_blank"
          rel="noopener noreferrer"
          className="footer-link"
        >
          Instagram ↗
        </a>
        <a href="tel:+4799112799" className="footer-link">
          99 11 27 99
        </a>
      </div>
    </footer>
  );
}
