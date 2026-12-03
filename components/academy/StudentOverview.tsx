const when=(s:string)=>new Intl.DateTimeFormat('es-CO',{timeZone:'America/Bogota',dateStyle:'medium',timeStyle:'short'}).format(new Date(s));

export function StudentOverview({enrollment,cohort,upcoming,lessons,unlockedCount,promotion,onNavigate}:{enrollment:any;cohort:any;upcoming:any[];lessons:any[];unlockedCount:number;promotion:any;onNavigate:(tab:string)=>void}) {
  if(enrollment.status==='pending')return <section className="ac-card ac-pending-enrollment">
    <span className="ac-label">Inscripción recibida</span><h2>Completa tu matrícula.</h2>
    <p>Tu inscripción está vinculada a esta cuenta. Para habilitar la programación de clases necesitamos confirmar el pago inicial.</p>
    <p>Si ya pagaste, consulta el estado o contacta al centro con tu referencia. No vuelvas a pagar mientras se verifica una operación pendiente.</p>
    <p className="ac-note">Referencia: {enrollment.id}</p>
    <button className="ac-button" onClick={()=>onNavigate('Mi matrícula y pagos')}>Consultar mi matrícula y pagos</button>
  </section>;
  const decision=({promoted:'Promoción aprobada',not_promoted:'Nivel requerido no alcanzado',pending:'Revisión pendiente'} as Record<string,string>)[promotion?.decision]||'Revisión pendiente';
  return <>
    <div className="ac-student-summary" aria-label="Resumen de tu semestre">
      <div><span>Mi nivel</span><strong>{cohort?.level||'Por confirmar'}</strong><small>{cohort?.name}</small></div>
      <div><span>Próximas reservas</span><strong>{upcoming.length}</strong><small>Hora de Colombia</small></div>
      <div><span>Lecciones habilitadas</span><strong>{unlockedCount} <small>/ {lessons.length}</small></strong><small>Según asistencia confirmada</small></div>
    </div>
    <div className="ac-grid2">
      <section className="ac-card"><h2>Tu próxima clase</h2>
        {upcoming.length?upcoming.slice(0,3).map(r=><article className="ac-upcoming-class" key={r.id}><h3>{lessons.find(l=>l.id===r.lesson_id)?.title||'Clase programada'}</h3><p>{when(r.session.starts_at)}</p>{r.session.meet_url?<a className="ac-button ac-small" href={r.session.meet_url} target="_blank" rel="noopener noreferrer">Entrar a Google Meet</a>:<p className="ac-note">El enlace aparece desde 24 horas antes, cuando el docente lo haya registrado.</p>}</article>):<p>Aún no tienes próximas reservas. Programa la semana siguiente desde Mi agenda. Si es tu primera semana, contacta al centro para coordinar tu reserva.</p>}
        <button className="ac-button ac-outline" onClick={()=>onNavigate('Mi agenda')}>Ver mi agenda</button>
      </section>
      <section className="ac-card"><h2>Continúa aprendiendo</h2><p>Los materiales y actividades se habilitan después de confirmar tu asistencia a cada lección.</p>
        <div className="ac-student-shortcuts"><button onClick={()=>onNavigate('Mi material')}>Mis materiales <span aria-hidden="true">→</span></button><button onClick={()=>onNavigate('Actividades')}>Actividades interactivas <span aria-hidden="true">→</span></button><button onClick={()=>onNavigate('Exámenes')}>Exámenes y resultados <span aria-hidden="true">→</span></button></div>
        <p className="ac-note">Puedes volver a presentar los exámenes dentro de su ventana. Reprobar una evaluación no bloquea las clases posteriores.</p>
      </section>
    </div>
    <section className="ac-card"><h3>Tu progreso académico</h3><p>Promoción al siguiente nivel: <strong>{decision}</strong>.</p>{cohort?.promotion_threshold==null?<p>Los criterios de promoción están pendientes de configuración docente.</p>:<p>Criterio: al menos {cohort.promotion_threshold}% en cada evaluación requerida, además de su umbral específico. Se utiliza tu mejor calificación válida.</p>}<p className="ac-note">La promoción se revisa al cierre del semestre; no se obtiene automáticamente por pagar o terminar el calendario.</p></section>
  </>;
}
