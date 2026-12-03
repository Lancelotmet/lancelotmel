"use client";

import Link from 'next/link';
import { FormEvent, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { loginDestination, STUDENT_PORTAL } from '@/lib/academy/navigation';

export function LoginClient() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [status, setStatus] = useState<string | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const destination = loginDestination(searchParams.get('next'));
  const academic = destination.split(/[?#]/)[0] === STUDENT_PORTAL;

  useEffect(() => {
    let mounted = true;
    async function resume() {
      try {
        const { data: { user } } = await createSupabaseBrowserClient().auth.getUser();
        if (mounted && academic && user?.email_confirmed_at) router.replace(destination);
      } catch { /* Keep the form available if the session check fails. */ }
    }
    void resume();
    return () => { mounted = false; };
  }, [academic, destination, router]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setStatus(null);
    try {
      const supabase = createSupabaseBrowserClient();
      const result =
        academic || mode === "login"
          ? await supabase.auth.signInWithPassword({ email: email.trim(), password })
          : await supabase.auth.signUp({ email: email.trim(), password });

      if (result.error) {
        const code = result.error.code;
        setStatus(code === 'invalid_credentials' ? 'El correo o la contraseña no coinciden. Revisa tus datos o recupera tu acceso.'
          : code === 'email_not_confirmed' ? 'Confirma tu correo con el enlace de acceso antes de ingresar.'
          : 'No se pudo completar el acceso. Revisa tus datos e inténtalo nuevamente.');
        return;
      }

      if (academic || mode === "login") {
        router.replace(destination);
        router.refresh();
        return;
      }
      setStatus("Cuenta creada. Revisa tu correo si la confirmación está activada.");
    } catch {
      setStatus('No pudimos conectar con el servicio de acceso. Tus datos se conservan; inténtalo nuevamente.');
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  return (
    <form className="ac-form" onSubmit={submit} aria-busy={busy}>
      {!academic && <div className="ac-tabs" aria-label="Tipo de acceso">
        <button aria-pressed={mode === "login"} disabled={busy} onClick={() => setMode("login")} type="button">Ingresar</button>
        <button aria-pressed={mode === "signup"} disabled={busy} onClick={() => setMode("signup")} type="button">Crear cuenta</button>
      </div>}
      <label>
        <span>Correo electrónico</span>
        <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" name="email" autoComplete="username" required maxLength={254}/>
      </label>
      <label>
        <span>Contraseña</span>
        <input value={password} onChange={(event) => setPassword(event.target.value)} type="password" name="password" autoComplete={!academic && mode === 'signup' ? 'new-password' : 'current-password'} required/>
      </label>
      <button className="ac-button" type="submit" disabled={busy}>{busy ? 'Conectando…' : academic || mode === "login" ? "Entrar a mi portal" : "Crear mi acceso"}</button>
      <Link href="/cuenta/acceso">Recuperar acceso o establecer contraseña</Link>
      {status ? <p className="ac-status" role="status">{status}</p> : null}
    </form>
  );
}
