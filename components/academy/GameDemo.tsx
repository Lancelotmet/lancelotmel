'use client';

import Image from 'next/image';
import {useEffect, useRef, useState} from 'react';
import styles from './GameDemo.module.css';

export function GameDemo() {
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [playing, setPlaying] = useState(false);
  const [loaded, setLoaded] = useState(false);

  function close() { dialog.current?.close(); }
  useEffect(() => {
    if (!playing) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    function receive(event: MessageEvent) {
      if (event.source === frame.current?.contentWindow && event.data?.type === 'lancelot.demo.close') close();
    }
    window.addEventListener('message', receive);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('message', receive);
    };
  }, [playing]);

  return <section id="demo" className={styles.demo} aria-labelledby="demo-title">
    <div className={styles.copy}>
      <p className="ac-eyebrow">PRUÉBALO SIN REGISTRARTE</p>
      <h3 id="demo-title">Una palabra.<br/>Un salto.</h3>
      <p><strong>Frecuencia Muerta · Signal Run</strong></p>
      <p>Acompaña a Nico por Puerto Aurora. Elige <span lang="en">too</span> o <span lang="en">enough</span> para superar los obstáculos: cada respuesta mueve la aventura.</p>
      <ul><li>Nico corre y salta automáticamente cuando aciertas.</li><li>Pulsa 1 o 2, o toca una respuesta en tu celular.</li><li>Tienes 3 segundos por pregunta. Puedes pausar y consultar el vocabulario.</li></ul>
      <button ref={trigger} className="ac-button" onClick={() => {setLoaded(false); setPlaying(true); dialog.current?.showModal();}}>Jugar la demo</button>
      <p className="ac-note">Ejemplo de práctica A2. La oferta 2027 es A1 y B1. Esta demo no registra notas ni avance en el portal; al cerrarla, la partida termina.</p>
    </div>
    <div className={styles.preview}><Image src="/prom2027/signal-activity.png" alt="Signal Run: aventura de plataformas y preguntas para practicar too y enough." width={800} height={520}/><span>12 obstáculos · 3 vidas · Inglés en acción</span></div>
    <dialog ref={dialog} className={styles.dialog} aria-labelledby="game-title" onClose={() => {setPlaying(false); setLoaded(false); trigger.current?.focus();}}>
      <div className={styles.bar}><div><strong id="game-title">Frecuencia Muerta · Signal Run</strong><small>Demo pública · Escape para salir</small></div><button type="button" autoFocus className="ac-button ac-small" onClick={close}>Cerrar juego</button></div>
      {playing && <><p className={styles.loading} role="status">{loaded ? 'Usa los controles del juego para comenzar.' : 'Cargando el juego…'}</p><iframe ref={frame} src="/demos/signal-run/index.html" title="Demo jugable de Frecuencia Muerta: Signal Run" sandbox="allow-scripts" allow="autoplay" referrerPolicy="no-referrer" onLoad={() => setLoaded(true)}/></>}
    </dialog>
  </section>;
}
