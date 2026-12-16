export const STUDENT_PORTAL = '/portal/academico';
export const STUDENT_LOGIN = '/login?next=%2Fportal%2Facademico';

/** Keep internal destinations and migrate old portal bookmarks. */
export function loginDestination(next: string | null): string {
  if (!next || !next.startsWith('/') || next.startsWith('//')) return STUDENT_PORTAL;
  try {
    const decoded = decodeURIComponent(next);
    if (decoded.startsWith('//') || /[\\\u0000-\u0020]/.test(decoded)) return STUDENT_PORTAL;
    const url = new URL(next, 'https://lancelotmet.com');
    if (url.origin !== 'https://lancelotmet.com') return STUDENT_PORTAL;
    if (url.pathname === '/portal' || url.pathname === '/portal/') url.pathname = STUDENT_PORTAL;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return STUDENT_PORTAL;
  }
}

export function portalInitialTab(section?: string) {
  return section === 'payments' ? 'Mi matrícula y pagos' : section === 'agenda' ? 'Mi agenda' : section === 'classes' ? 'Mis clases' : section === 'account' ? 'Perfil' : 'Inicio';
}

export function enrollmentStatusLabel(status: string) {
  return ({pending:'Pendiente de matrícula',active:'Activa',completed:'Semestre finalizado',cancelled:'Cancelada'} as Record<string,string>)[status] || 'En revisión';
}
