"use client";
import { useActionState } from "react";
import { signupAgency } from "../login/actions";
import { Notice } from "@/components/ui";

export default function SignupForm({ text, languages, locale }: { text: Record<string, string>; languages: { code: string; label: string }[]; locale: string }) {
  const [state, action, pending] = useActionState(signupAgency, undefined);
  const d = state?.data ?? {};
  return (
    <form action={action} className="stack">
      <Notice error={state?.error} />
      <label>{text.agencyName}<input name="agencyName" required maxLength={80} defaultValue={d.agencyName} /></label>
      <label>{text.yourName}<input name="name" required autoComplete="name" defaultValue={d.name} /></label>
      <label>{text.email}<input name="email" type="email" required autoComplete="email" defaultValue={d.email} /></label>
      <label>{text.password}<input name="password" type="password" minLength={10} required autoComplete="new-password" /><small>{text.passwordHint}</small></label>
      <label>{text.language}<select name="locale" defaultValue={locale}>{languages.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}</select></label>
      <button className="btn pri" disabled={pending}>{text.signup}</button>
    </form>
  );
}
