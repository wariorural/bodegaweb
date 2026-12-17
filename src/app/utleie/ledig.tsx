'use client';

import { useState } from 'react';
import type { Maned } from '../kalender';

const UKEDAGER = ['Man', 'Tir', 'Ons', 'Tor', 'Fre', 'Lør', 'Søn'];

// Bare hele timer, som åpningstidene på siden («19–01»). Minutter rundes opp,
// men ikke over midnatt: 23:30 blir 23:59, så tiden blir stående på riktig dag.
const time = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  if (h === 23 && m > 0) return '23:59';
  return String(h + (m > 0 ? 1 : 0)).padStart(2, '0');
};
const tidsrom = (fra: string, til: string) => (til ? `${time(fra)}–${time(til)}` : time(fra));

// Samme rutenett som forsiden, men uten popup: her er spørsmålet om dagen er
// ledig. En kommende dag er en knapp som fyller inn datoen i skjemaet.
export default function Ledig({ maneder, iDag }: { maneder: Maned[]; iDag: string }) {
  const [idx, setIdx] = useState(0);
  const [valgt, setValgt] = useState('');
  const maned = maneder[idx];
  const [y, m] = maned.key.split('-').map(Number);
  const forskyv = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 6) % 7;
  const dager = new Date(Date.UTC(y, m, 0)).getUTCDate();

  // Skjemaet er ukontrollert, så datoen settes rett på feltet. Fokus flyttes til
  // «Fra kl.», som er det neste de må fylle ut — på telefon ruller siden dit.
  function velg(dag: string) {
    setValgt(dag);
    const dato = document.querySelector<HTMLInputElement>('.u-skjema input[name="dato"]');
    if (dato) dato.value = dag;
    document.querySelector<HTMLInputElement>('.u-skjema input[name="fra"]')?.focus();
  }

  return (
    <div className="u-kal">
      <div className="u-kal-nav">
        <button type="button" onClick={() => setIdx(idx - 1)} disabled={idx === 0} aria-label="Forrige måned">←</button>
        <span aria-live="polite">{maned.navn} {maned.ar}</span>
        <button type="button" onClick={() => setIdx(idx + 1)} disabled={idx === maneder.length - 1} aria-label="Neste måned">→</button>
      </div>
      <div className="kal-grid">
        {UKEDAGER.map(d => <div key={d} className="kal-ukedag">{d}</div>)}
        {Array.from({ length: forskyv }, (_, i) => <div key={`f${i}`} className="kal-dag kal-dag--utenfor" />)}
        {Array.from({ length: dager }, (_, i) => {
          const dag = `${maned.key}-${String(i + 1).padStart(2, '0')}`;
          const rader = maned.rader.filter(r => r.dag === dag);
          const cls = ['kal-dag', dag === iDag && 'kal-dag--idag', dag < iDag && 'passert'].filter(Boolean).join(' ');
          const innhold = (
            <>
              <span className="kal-dato">{i + 1}</span>
              {rader.map(r => (
                <span key={r.id} className="kal-arr">
                  <span className="kal-tid">{tidsrom(r.tid, r.slutt)}</span>
                  <span className="kal-tittel">{r.tittel}</span>
                </span>
              ))}
            </>
          );
          if (dag < iDag) return <div key={dag} className={cls}>{innhold}</div>;
          const status = rader.length ? `opptatt: ${rader.map(r => `${tidsrom(r.tid, r.slutt)} ${r.tittel}`).join(', ')}` : 'ledig';
          return (
            <button
              key={dag}
              type="button"
              className={cls}
              aria-pressed={valgt === dag}
              aria-label={`${i + 1}. ${maned.navn}, ${status}`}
              onClick={() => velg(dag)}
            >
              {innhold}
            </button>
          );
        })}
      </div>
    </div>
  );
}
