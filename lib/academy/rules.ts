export const TIMEZONE = 'America/Bogota';
export const CAMPAIGN = 'prom2027';
export const TERMS_VERSION = 'prom2027-2026-12-03';
export const MONTHLY_COP = 120000;
export const ENROLLMENT_COP = 35000;
export const conditions = [
  'Cada nivel es semestral. La oferta inicial es A1 · Inicial y B1 · Intermedio.',
  'Programas la semana siguiente durante la semana anterior, de lunes a domingo (Hora de Colombia).',
  'Cada semana trabajamos tres clases diferentes. El contenido del lunes se repite el martes; el del miércoles, el jueves; y el del viernes, el sábado.',
  'Para cambiar una reserva deben faltar al menos 24 horas tanto para la sesión original como para la nueva. Deben ser sesiones del mismo contenido, nivel y cohorte, y existir cupo.',
  'Cada sesión admite como máximo 20 estudiantes. Elegir una jornada es una preferencia y no reserva una plaza.',
  'Solo se habilita el material de las clases vistas, con asistencia individual confirmada por el docente.',
  'Los exámenes tienen ventanas de presentación e intentos ilimitados dentro de ellas. Si hay duración por intento, también se respeta el cierre general.',
  'Reprobar una evaluación permite continuar con los contenidos posteriores según la asistencia.',
  'Para pasar al siguiente nivel debes alcanzar el nivel académico requerido al finalizar el semestre. La promoción requiere revisión académica.',
  'El enlace de Google Meet aparece en tu reserva desde 24 horas antes de la sesión. Abrirlo no registra asistencia.',
];
export function schedule(level: string, shift: string) {
  return { weekdays: level === 'A1' ? (shift === 'morning' ? '7:00–8:00 a. m.' : '6:00–7:00 p. m.') : (shift === 'morning' ? '8:00–9:00 a. m.' : '7:00–8:00 p. m.'), saturday: level === 'A1' ? '2:00–3:00 p. m.' : '3:00–4:00 p. m.' };
}
export function canReschedule(original: string, destination: string, now: number) {
  return Date.parse(original) - now >= 86400000 && Date.parse(destination) - now >= 86400000;
}
export function canViewMeet(session:{starts_at:string;ends_at:string;status:string}, reserved:boolean, now:number) {
  return reserved && session.status==='available' && now>=Date.parse(session.starts_at)-86400000 && now<=Date.parse(session.ends_at);
}
export function priorWeekWindow(session: string, now: number) {
  const local = new Date(Date.parse(session) - 5 * 3600000);
  const monday = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() - (local.getUTCDay() + 6) % 7) + 5 * 3600000;
  return now >= monday - 7 * 86400000 && now < monday;
}
export function csvCell(value: unknown) {
  let text = String(value ?? '');
  if (/^[\s]*[=+@\-\t\r]/.test(text)) text = "'" + text;
  return '"' + text.replaceAll('"', '""') + '"';
}
