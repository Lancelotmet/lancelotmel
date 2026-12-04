'use client';
export default function Error({reset}:{reset:()=>void}){return <main className="ac-workspace"><h1>No pudimos abrir el taller.</h1><p>Tus datos se conservan. Revisa tu conexión y vuelve a intentar.</p><button className="ac-button" onClick={reset}>Reintentar</button></main>;}
