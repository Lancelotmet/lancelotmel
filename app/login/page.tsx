import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { LoginClient } from "@/components/marketplace/LoginClient";
import '@/components/academy/academy.css';

export const metadata = { title: 'Acceso al portal académico | LANCELOT MET', robots: { index: false, follow: false } };

export default function LoginPage() {
  return (
    <div className="academy">
      <header className="ac-header">
        <Link className="ac-brand" href="/" aria-label="Volver al inicio de LANCELOT MET"><Image src="/brand/lancelot-logo-official.png" alt="LANCELOT MET" width={190} height={105} priority/></Link>
        <Link className="ac-button ac-outline ac-small" href="/prom2027">Cursos 2027</Link>
      </header>
      <main className="ac-container ac-login">
        <section className="ac-login-intro" aria-labelledby="login-heading">
          <p className="ac-eyebrow">LANCELOT · ENGLISH SCREEN</p>
          <h1 id="login-heading">Tu inglés continúa aquí.</h1>
          <p>Entra con tu cuenta LANCELOT para explorar historias, escuchar conversaciones y practicar inglés a tu ritmo.</p>
          <ul className="ac-login-features">
            <li><strong>Agenda y clases en vivo</strong><span>Reserva tus sesiones y consulta el acceso a Google Meet desde 24 horas antes.</span></li>
            <li><strong>Inglés dentro de una historia</strong><span>Listening, grammar, conversación, lectura, vocabulario y misiones con el arte de Frecuencia Muerta.</span></li>
            <li><strong>Matrícula y pagos</strong><span>Consulta los períodos cubiertos y administra tu renovación automática.</span></li>
          </ul>
          <p className="ac-note">Desde el ser para el saber.</p>
        </section>
        <section className="ac-card ac-login-card" aria-labelledby="access-heading">
          <p className="ac-eyebrow">BIENVENIDO A LANCELOT MET</p>
          <h2 id="access-heading">Ingresa a tu cuenta.</h2>
          <p>Usa el correo y la contraseña de tu cuenta.</p>
          <Suspense fallback={<p role="status">Preparando acceso…</p>}>
            <LoginClient />
          </Suspense>
          <div className="ac-login-help"><p>¿Todavía no te has matriculado?</p><Link href="/matricula">Completar mi inscripción →</Link><p className="ac-note">Crear una cuenta no confirma una matrícula. El pago debe estar aprobado y verificado.</p></div>
        </section>
      </main>
    </div>
  );
}
