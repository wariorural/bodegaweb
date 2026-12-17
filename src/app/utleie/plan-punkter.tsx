'use client';

import { useEffect, useState } from 'react';
import { PUNKTER } from './innhold';

// Avkrysningsboksene i skjemaet er fasiten. Et trykk på A eller B klikker den
// tilsvarende boksen, og change-eventet derfra holder tegningen i takt — også når
// noen krysser av nede i skjemaet.
export default function PlanPunkter() {
  const [valgt, setValgt] = useState<string[]>([]);

  useEffect(() => {
    const synk = (e: Event) => {
      if ((e.target as HTMLInputElement).name !== 'punkt') return;
      setValgt([...document.querySelectorAll<HTMLInputElement>('.u-skjema input[name="punkt"]:checked')].map(i => i.value));
    };
    document.addEventListener('change', synk);
    return () => document.removeEventListener('change', synk);
  }, []);

  return PUNKTER.map((p) => (
    <button
      key={p}
      type="button"
      className="u-plan-punkt"
      aria-pressed={valgt.includes(p)}
      aria-label={`Velg ${p.toLowerCase()} i skjemaet`}
      onClick={() => document.querySelector<HTMLInputElement>(`.u-skjema input[name="punkt"][value="${p}"]`)?.click()}
    >
      <span>{p.split(' ')[1]}</span>
    </button>
  ));
}
