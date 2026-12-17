'use client';

import { useEffect, useRef, useState } from 'react';
import { PUNKTER, PUNKT_NOTE, TEKNISK } from './innhold';

const TYPER = ['Lukket arrangement', 'Åpent arrangement', 'Vet ikke ennå'];

export default function Skjema() {
  const [status, setStatus] = useState<'klar' | 'sender' | 'sendt'>('klar');
  const [feil, setFeil] = useState('');
  // Signert tidsstempel fra serveren — tidsvakten mot bots (se api/utleie).
  const stempel = useRef('');
  useEffect(() => {
    fetch('/api/utleie').then(r => r.json()).then(d => { stempel.current = d.t; }).catch(() => {});
  }, []);
  // disabled midt i en jobb flytter fokus til <body> og gir det aldri tilbake,
  // og fjerner knappen fra tilgjengelighetstreet. Vakt + aria-busy i stedet.
  const sender = useRef(false);

  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sender.current) return;
    sender.current = true;
    setStatus('sender');
    setFeil('');

    const data = new FormData(e.currentTarget);
    const felt = Object.fromEntries(data);
    const res = await fetch('/api/utleie', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // Avkrysningsgruppene må hentes med getAll — Object.fromEntries beholder
      // bare den siste verdien når flere bokser deler navn.
      body: JSON.stringify({
        ...felt,
        utstyr: data.getAll('utstyr').join(', '),
        punkt: data.getAll('punkt').join(', '),
        t: stempel.current,
      }),
    }).catch(() => null);

    sender.current = false;

    if (res?.ok) {
      setStatus('sendt');
      return;
    }
    const svar = await res?.json().catch(() => null);
    setFeil(svar?.feil ?? 'Noe gikk galt. Send gjerne en mail til bodega@part.no.');
    setStatus('klar');
  }

  if (status === 'sendt') {
    return (
      <p className="u-sendt" role="status">
        Takk – forespørselen er sendt. Vi svarer fra bodega@part.no, vanligvis
        innen et par dager.
      </p>
    );
  }

  return (
    <form className="u-skjema" onSubmit={send} noValidate>
      <div className="u-rad">
        <label className="u-felt">
          <span>Navn</span>
          <input name="navn" maxLength={300} required autoComplete="name" />
        </label>
        <label className="u-felt">
          <span>Organisasjon</span>
          <input name="organisasjon" maxLength={300} autoComplete="organization" />
        </label>
      </div>

      <div className="u-rad">
        <label className="u-felt">
          <span>E-post</span>
          <input name="epost" type="email" maxLength={300} required autoComplete="email" />
        </label>
        <label className="u-felt">
          <span>Telefon</span>
          <input name="telefon" type="tel" maxLength={300} inputMode="tel" autoComplete="tel" />
        </label>
        <label className="u-felt">
          <span>Antall gjester</span>
          <input name="antall" type="number" min="1" max="67" inputMode="numeric" />
        </label>
      </div>

      <div className="u-rad u-rad-tid">
        <label className="u-felt">
          <span>Ønsket dato</span>
          <input name="dato" type="date" />
        </label>
        <label className="u-felt">
          <span>Fra kl.</span>
          <input name="fra" type="time" required />
        </label>
        <label className="u-felt">
          <span>Til kl.</span>
          <input name="til" type="time" required />
        </label>
      </div>

      <fieldset className="u-valg">
        <legend>Type arrangement</legend>
        {TYPER.map((t) => (
          <label key={t}>
            <input type="radio" name="type" value={t} defaultChecked={t === TYPER[2]} />
            <span>{t}</span>
          </label>
        ))}
      </fieldset>

      <fieldset className="u-valg">
        <legend>Utstyr dere ønsker</legend>
        {TEKNISK.map((t) => (
          <label key={t}>
            <input type="checkbox" name="utstyr" value={t} />
            <span>{t}</span>
          </label>
        ))}
      </fieldset>

      <fieldset className="u-valg">
        <legend>Foredrag eller innlegg</legend>
        <p className="u-note">{PUNKT_NOTE}</p>
        {PUNKTER.map((p) => (
          <label key={p}>
            <input type="checkbox" name="punkt" value={p} />
            <span>{p}</span>
          </label>
        ))}
      </fieldset>

      <label className="u-felt">
        <span>Om foredraget</span>
        <textarea name="foredrag" rows={3} maxLength={5000} />
      </label>

      <label className="u-felt">
        <span>Hva har dere lyst til å gjøre?</span>
        <textarea name="melding" rows={5} maxLength={5000} required />
      </label>

      <div className="u-honeypot" aria-hidden="true">
        {/* Felle for bots. Navnet må ikke ligne noe nettleseren autoutfyller: het den
            «firma», kunne Chrome fylle den sammen med Organisasjon, og en ekte
            forespørsel ble kastet i stillhet. */}
        <label htmlFor="kontroll">Ikke fyll ut</label>
        <input id="kontroll" name="kontroll" tabIndex={-1} autoComplete="off" />
      </div>

      {feil && (
        <p className="u-feil" role="alert">
          {feil}
        </p>
      )}

      <button type="submit" className="u-send" aria-busy={status === 'sender'}>
        {status === 'sender' ? 'Sender …' : 'Send forespørsel'}
      </button>
    </form>
  );
}
