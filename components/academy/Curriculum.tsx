'use client';

import {useEffect, useState, type CSSProperties} from 'react';
import curriculum from '@/content/academy/curriculo-2027.json';
import {useCampaign} from './CampaignProvider';
import {CampaignLink} from './CampaignLink';
import styles from './Curriculum.module.css';

type Module = typeof curriculum.courses[number]['modules'][number];
type Unit = Module['units'][number];
const pad = (value: number) => String(value).padStart(2, '0');

function Icon({kind, className}: {kind: 'arrow'|'plus'|'voice'|'play'|'file'|'spark'|'download'; className?: string}) {
  const paths = {arrow:'M5 12h14m-6-6 6 6-6 6',plus:'M12 5v14M5 12h14',voice:'M8 10a4 4 0 0 1 8 0v3a4 4 0 0 1-8 0Zm-3 3a7 7 0 0 0 14 0M12 20v2',play:'m9 5 11 7-11 7ZM3 5v14',file:'M14 3H5v18h14V8Zm0 0v5h5M8 12h8M8 16h6',spark:'m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5Z',download:'M12 3v12m-5-5 5 5 5-5M5 17v4h14v-4'};
  return <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[kind]}/></svg>;
}

function UnitCard({unit, compact}: {unit: Unit; compact: boolean}) {
  return <article className={styles.unit} id={unit.code} data-unit={unit.code}>
    <p className={styles.unitNumber}>UNIDAD {pad(unit.number)} <span>{unit.code}</span></p>
    <h5>{unit.title}</h5>
    <p className={styles.fieldLabel}>Lo que podrás hacer</p>
    <p>{unit.can}</p>
    <details className={styles.unitDetails} open={!compact || undefined}>
      <summary>Tu misión y la prueba de tu avance <Icon kind="plus"/></summary>
      <div className={styles.unitExtra}>
        <div><p className={styles.fieldLabel}><Icon kind="play"/>Tu misión</p><p>{unit.game}</p></div>
        <div><p className={styles.fieldLabel}><Icon kind="file"/>La prueba de tu avance</p><p>{unit.evidence}</p></div>
      </div>
    </details>
  </article>;
}

function ModuleDetail({module, level, compact}: {module: Module; level: string; compact: boolean}) {
  return <div className={styles.detailInner}>
    <div className={styles.detailHeading}>
      <div><p className="ac-eyebrow">ESTÁS EXPLORANDO · {level} / MÓDULO {pad(module.number)}</p><h4>{module.title}</h4></div>
      <span>Semanas {module.start_week}–{module.end_week}<br/>4 unidades para practicar</span>
    </div>
    <div className={styles.units}>{module.units.map(unit => <UnitCard key={unit.code} unit={unit} compact={compact}/>)}</div>
    <div className={styles.takeaways}>
      <aside className={styles.mindset}><Icon kind="spark"/><div><p className={styles.fieldLabel}>Mindset que te llevas</p><p className={styles.mindsetQuote}>{module.mindset}</p><p className={styles.fieldLabel}>Pruébalo en otro aprendizaje</p><p>{module.transfer}</p></div></aside>
      <div className={styles.checkpoint}><p className={styles.fieldLabel}>Tu reto de cierre</p><p>{module.checkpoint}</p><p className={styles.fieldLabel}>Capacidad que te llevas</p><p className={styles.capacity}>{module.badge}</p><small>Una meta que demostrarás en clase, no un logro por explorar esta página.</small></div>
    </div>
  </div>;
}

export function Curriculum() {
  const campaign = useCampaign();
  const level = campaign?.level || 'A1';
  const course = curriculum.courses.find(course => course.level === level)!;
  const [selected, setSelected] = useState(1);
  const [expanded, setExpanded] = useState<number[]>([1]);
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const media = matchMedia('(max-width: 700px)');
    const sync = () => setCompact(media.matches);
    sync(); media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);
  const choose = (number: number) => {
    setSelected(number);
    // Leave earlier mobile sections open so the tapped heading stays in place.
    setExpanded(items => compact && items.includes(number) ? items.filter(n => n !== number) : [...new Set([...items, number])]);
  };
  return <section id="programa" className={styles.program} aria-labelledby="programa-title">
    <div className="ac-container">
      <header className={styles.sectionHeading}>
        <div><p className="ac-eyebrow">INGLÉS PARA HACER COSAS</p><h2 id="programa-title">Descubre todo<br/>lo que podrás hacer.</h2></div>
        <p>Cada módulo te lleva a una nueva capacidad. La practicas con misiones, la aplicas en situaciones cercanas y guardas la prueba de tu avance.</p>
      </header>
      <div className={styles.levelBar}>
        <span>Elige tu punto de partida</span>
        <div className={styles.levelSelector} role="group" aria-label="Nivel del programa">
          {(['A1','B1'] as const).map(l => <button key={l} type="button" aria-pressed={level===l} aria-controls="recorrido-contenido" onClick={() => campaign?.selectLevel(l)}><strong>{l}</strong><span>{l==='A1'?'Inicial':'Intermedio'}</span><Icon kind="arrow"/></button>)}
        </div>
      </div>
      <p className={styles.srOnly} role="status">Explorando {level}: {course.title}. 6 módulos y 24 unidades.</p>
      <div id="recorrido-contenido" data-level={level}>
        <div className={styles.courseIntro}>
          <div className={styles.courseIdentity}><span className={styles.levelMark}>{level}<span>NIVEL SEMESTRAL</span></span><div><p className="ac-eyebrow">TU RECORRIDO {level}</p><h3>{course.title}</h3><p className={styles.tagline}>{course.tagline}</p><p className={styles.entry}>{level==='B1'&&<strong>Base de ingreso: A2 funcional. </strong>}{course.entry}</p></div></div>
          <div className={styles.horizon}><span className={styles.fieldLabel}>Al terminar, imagina poder…</span><p>{course.exit}</p></div>
        </div>
        <dl className={styles.facts}>
          <div><dt>Nivel</dt><dd>Semestral</dd></div><div><dt>Módulos</dt><dd>06</dd></div><div><dt>Unidades</dt><dd>24</dd></div><div><dt>Clases diferentes</dt><dd>3 <span>por semana</span></dd></div>
        </dl>
        <p className={styles.calendarNote}>Diseño base: 24 semanas lectivas y 72 horas en vivo de contenidos diferentes. Las fechas se ajustan al calendario académico. Las repeticiones son alternativas de asistencia y no suman horas al programa.</p>

        <div className={styles.mapHeading}><div><p className="ac-eyebrow">DE TU PRIMER INTENTO A TU MISIÓN FINAL</p><h3>Seis módulos. Un mundo de posibilidades.</h3></div><p>Elige un módulo para conocer sus cuatro unidades.</p></div>
        <div className={styles.moduleMap}>
          {course.modules.map(module => {
            const open = compact ? expanded.includes(module.number) : selected===module.number;
            const id = `${level}-M${pad(module.number)}`;
            return <div className={styles.moduleItem} key={module.number} style={{'--module-row':Math.ceil(module.number/3),'--module-col':(module.number-1)%3+1} as CSSProperties}>
              <button type="button" className={styles.moduleButton} id={`${id}-button`} aria-expanded={open} aria-controls={id} onClick={() => choose(module.number)}>
                <span className={styles.moduleMeta}><span className={styles.moduleNumber}>{pad(module.number)}</span><span>Semanas {module.start_week}–{module.end_week}</span><Icon kind="plus"/></span>
                <span className={styles.moduleTitle}>{module.title}</span><span className={styles.moduleGoal}>{module.goal}</span>
                <span className={styles.moduleAction}>{open?'Módulo seleccionado':'Explorar las 4 unidades'}<Icon kind="arrow"/></span>
              </button>
              <div id={id} className={styles.moduleDetail} role="region" aria-labelledby={`${id}-button`} hidden={!open}><ModuleDetail module={module} level={level} compact={compact}/></div>
            </div>;
          })}
        </div>
        <p className={styles.publicNote}><Icon kind="file"/><span>Estás explorando el programa público. Los archivos de clase, juegos privados, enlaces Meet y exámenes se consultan en tu portal. El material de cada lección se habilita tras tu asistencia confirmada.</span></p>

        <section className={styles.week} aria-labelledby="semana-title">
          <div className={styles.weekHeading}><p className="ac-eyebrow">ASÍ SE VIVE UNA SEMANA</p><h3 id="semana-title">Lo descubres.<br/>Lo intentas. Lo haces.</h3><p>Una misma capacidad, tres momentos para ponerla en práctica.</p></div>
          <ol className={styles.weekSteps}>
            {[
              ['Conecta y explora','Comprende modelos y prueba las primeras acciones.','voice'],
              ['Juega y resuelve','Utiliza el inglés en una misión compartida o digital.','play'],
              ['Ponlo en el mundo','Realiza una tarea y conserva una evidencia.','file']
            ].map(([title, description, kind], i) => <li key={title}><span className={styles.weekIcon}><Icon kind={kind as 'voice'|'play'|'file'}/></span><div><span className={styles.fieldLabel}>MOMENTO {i+1}</span><h4>{title}</h4><p>{description}</p>{i===1&&<p className={styles.weekExample}><strong>En tu primera unidad:</strong> {course.modules[0].units[0].game}</p>}</div></li>)}
          </ol>
        </section>
        <div className={styles.practiceNote}><Icon kind="spark"/><p><strong>Un mindset se practica.</strong> Intentas, recuperas lo aprendido, pides ayuda, revisas una estrategia y reconoces un avance. {course.practice}</p></div>

        <details className={styles.courseDetails} key={`supports-${level}`}><summary>Tu punto de partida, tus apoyos y cómo reconocerás el avance <Icon kind="plus"/></summary><div className={styles.supports}>
          <div><h4>Tu primera evidencia</h4><p>{course.baseline}</p><h4>Apoyos para tu nivel</h4><p>{course.support}</p><h4>Tu siguiente tramo</h4><p>{course.progression}</p><p>Las evaluaciones tienen ventanas publicadas e intentos ilimitados dentro de ellas. Aunque no apruebes una evaluación, puedes continuar los contenidos. La promoción se revisa según tu desempeño al cierre del semestre.</p></div>
          <div><h4>Cómo reconocerás lo que ya puedes hacer</h4><dl className={styles.dimensions}>{course.dimensions.map(([title, text]) => <div key={title}><dt>{title}</dt><dd>{text}</dd></div>)}</dl><p className={styles.calendarNote}>{course.standard_note}</p></div>
        </div></details>

        <section className={styles.finalMission} aria-labelledby="mision-final-title">
          <div className={styles.finalIntro}><p className="ac-eyebrow">TU MISIÓN FINAL · {level} / UNIDAD 24</p><h3 id="mision-final-title">{course.final_title}</h3><p>{course.final_story}</p><div className={styles.finalOutputs}><Icon kind="file"/><div><h4>Las pruebas de lo que podrás hacer</h4><p>{course.final_outputs}</p></div></div></div>
          <ol className={styles.stations}>{course.final_steps.map(([title,text],i) => <li key={i}><span>{pad(i+1)}</span><div><h4>{title}</h4><p>{text}</p></div></li>)}</ol>
          <div className={styles.finalCta}><p>Imagina poder hacerlo.<br/><strong>Empieza a construirlo con LANCELOT.</strong></p><CampaignLink href={`/matricula?level=${level}`} className="ac-button">Quiero empezar {level}<Icon kind="arrow"/></CampaignLink></div>
        </section>
        <div className={styles.download}><div><strong>Tu recorrido, también para llevar.</strong><span>Consulta el programa completo de {level} cuando quieras.</span></div><a href={`/programas/LANCELOT_Programa_Curricular_${level}_2027.docx`} download><Icon kind="download"/>Descargar programa {level}<span>DOCX · Word</span></a></div>
      </div>
    </div>
  </section>;
}
