"use client";
import { useActionState, useEffect, useRef, useState } from "react";
import { completeSetup } from "./actions";
import { Notice } from "@/components/ui";

type Props = {
  text: Record<string, string>;
  locale: string;
  currencies: { code: string; label: string }[];
  languages: { code: string; label: string }[];
};

export default function SetupForm({ text, locale, currencies, languages }: Props) {
  const [state, action, pending] = useActionState(completeSetup, undefined);
  const [step, setStep] = useState(0);
  const steps = [text["setup.step1"], text["setup.step2"], text["setup.step3"]];
  const cur = useRef<HTMLSelectElement>(null);
  // Pre-select the visitor's likely currency from their browser region (after hydration, so server and browser HTML match).
  useEffect(() => {
    try {
      const region = new Intl.Locale(navigator.language).maximize().region ?? "";
      const map: Record<string, string> = { US: "USD", GB: "GBP", AE: "AED", SA: "SAR", IN: "INR", CH: "CHF", PK: "PKR", CA: "CAD", AU: "AUD", QA: "QAR", KW: "KWD", EG: "EGP" };
      if (map[region] && cur.current) cur.current.value = map[region];
    } catch {}
  }, []);
  const next = (e: React.MouseEvent) => {
    const fs = (e.currentTarget as HTMLElement).closest("fieldset");
    const bad = fs && [...fs.querySelectorAll("input,select")].find((i) => !(i as HTMLInputElement).checkValidity());
    if (bad) (bad as HTMLInputElement).reportValidity();
    else setStep(step + 1);
  };
  return (
    <form action={action} className="stack">
      <div>
        <h1>{text["setup.title"]}</h1>
        <p className="hint">{text["setup.intro"]}</p>
      </div>
      <div className="steps">{steps.map((s, i) => <span key={s} aria-current={i === step ? "step" : undefined}>{i + 1}. {s}</span>)}</div>
      <Notice error={state?.error} />

      <fieldset hidden={step !== 0}>
        <label>{text["setup.platformName"]}<input name="name" required maxLength={60} placeholder="PresenceOS" /><small>{text["setup.platformNameHint"]}</small></label>
        <label className="check"><input type="checkbox" name="allowSignup" defaultChecked />{text["setup.allowSignup"]}</label>
        <div className="acts"><button type="button" className="btn pri" onClick={next}>{text["common.next"]}</button></div>
      </fieldset>

      <fieldset hidden={step !== 1}>
        <label>{text["setup.currency"]}
          <select name="currency" defaultValue="EUR" ref={cur}>
            {currencies.map((c) => <option key={c.code} value={c.code}>{c.code} · {c.label}</option>)}
          </select>
          <small>{text["setup.currencyHint"]}</small>
        </label>
        <div>
          <p style={{ fontWeight: 500, fontSize: 14, marginBottom: 6 }}>{text["setup.languages"]}</p>
          <div className="row">{languages.map((l) => <label key={l.code} className="check"><input type="checkbox" name="locales" value={l.code} defaultChecked />{l.label}</label>)}</div>
        </div>
        <label>{text["setup.defaultLanguage"]}
          <select name="defaultLocale" defaultValue={locale}>{languages.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}</select>
        </label>
        <div className="acts">
          <button type="button" className="btn" onClick={() => setStep(0)}>{text["common.back"]}</button>
          <button type="button" className="btn pri" onClick={next}>{text["common.next"]}</button>
        </div>
      </fieldset>

      <fieldset hidden={step !== 2}>
        <label>{text["common.name"]}<input name="adminName" required autoComplete="name" /></label>
        <label>{text["common.email"]}<input name="adminEmail" type="email" required autoComplete="email" /></label>
        <label>{text["common.password"]}<input name="password" type="password" minLength={10} required autoComplete="new-password" /><small>{text["auth.passwordHint"]}</small></label>
        <div className="acts">
          <button type="button" className="btn" onClick={() => setStep(1)}>{text["common.back"]}</button>
          <button className="btn pri" disabled={pending}>{text["setup.finish"]}</button>
        </div>
      </fieldset>
    </form>
  );
}
