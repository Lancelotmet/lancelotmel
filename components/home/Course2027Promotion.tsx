import Link from "next/link";
import styles from "./Course2027Promotion.module.css";

export function Course2027Promotion() {
  return (
    <section className={styles.section} id="ingles-2027" aria-labelledby="course-2027-title">
      <div className={`home-shell ${styles.layout}`}>
        <div className={styles.copy}>
          <p className={styles.eyebrow}>LANCELOT MET · Cursos de inglés 2027</p>
          <h2 id="course-2027-title">Empieza como debe ser.<br /><span>Desbloquea tu inglés.</span></h2>
          <p className={styles.intro}>Identificamos qué bloquea tu aprendizaje y cómo ayudarte a superarlo. Aprende inglés con mindsets, clases en vivo y material digital, interactivo y gamificado.</p>
          <ul className={styles.features} aria-label="Características del curso">
            <li>A1 · Inicial</li>
            <li>B1 · Intermedio</li>
            <li>Niveles semestrales</li>
          </ul>
          <Link className={styles.cta} href="/prom2027">Conocer el curso 2027 <span aria-hidden="true">→</span></Link>
          <p className={styles.caption}>Consulta horarios, metodología y el proceso de matrícula.</p>
        </div>
        <div className={styles.details}>
          <p className={styles.label}>Tu próximo comienzo</p>
          <p className={styles.date}><time dateTime="2027-01-05">5 de enero <span>de 2027</span></time></p>
          <p className={styles.modality}>Clases virtuales en vivo por Google Meet.<br />Máximo 20 estudiantes por sesión.</p>
          <dl className={styles.prices}>
            <div><dt>Matrícula</dt><dd>$35.000 <span>COP</span></dd></div>
            <div><dt>Mensualidad</dt><dd>$120.000 <span>COP</span></dd></div>
            <div className={styles.total}><dt>Total inicial<small>Matrícula + primer mes</small></dt><dd>$155.000 <span>COP</span></dd></div>
          </dl>
          <p className={styles.note}>Desde el ser para el saber.</p>
        </div>
      </div>
    </section>
  );
}
