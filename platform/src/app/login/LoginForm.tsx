"use client";
import { useActionState } from "react";
import { login } from "./actions";
import { Notice } from "@/components/ui";

export default function LoginForm({ text }: { text: Record<string, string> }) {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <form action={action} className="stack">
      <Notice error={state?.error} />
      <label>{text.email}<input name="email" type="email" required autoComplete="email" defaultValue={state?.data?.email} /></label>
      <label>{text.password}<input name="password" type="password" required autoComplete="current-password" /></label>
      <button className="btn pri" disabled={pending}>{text.login}</button>
    </form>
  );
}
