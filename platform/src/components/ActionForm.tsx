"use client";
import { useActionState, type ReactNode } from "react";
import type { FormState } from "@/lib/form";
import { Notice } from "./ui";

/** A form bound to a server action, showing its success or error message. */
export default function ActionForm({
  action, submit, children, className = "stack", secondary,
}: {
  action: (s: FormState, f: FormData) => Promise<FormState>;
  submit: string;
  children?: ReactNode;
  className?: string;
  secondary?: boolean;
}) {
  const [state, act, pending] = useActionState(action, undefined);
  return (
    <form action={act} className={className}>
      <Notice ok={state?.ok} error={state?.error} />
      {children}
      <div className="acts"><button className={secondary ? "btn" : "btn pri"} disabled={pending}>{submit}</button></div>
    </form>
  );
}
