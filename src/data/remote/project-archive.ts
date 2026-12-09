import { type Project, type ProjectRepository, isProject } from '@/domain/project';

/** Optional adapter, called only by an explicit archive action. Never used by the editor's autosave.
 * A future authenticated cloud API can implement ProjectRepository without changing domain or UI.
 * Background sync / conflict resolution belongs in a separate scheduler (WorkManager on Android).
 */
export class WorkspaceArchive implements ProjectRepository {
  async list(): Promise<Project[]> {
    const response = await fetch('/api/projects');
    if (!response.ok) throw new Error('Archive indisponible. Vos projets locaux sont en sécurité.');
    const body = await response.json();
    return body.projects.filter(isProject);
  }
  async get(id: string) { return (await this.list()).find(p=>p.id===id); }
  async save(project: Project) {
    const response = await fetch('/api/projects',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(project)});
    if (!response.ok) throw new Error('Impossible de créer la copie. Le projet reste sauvegardé localement.');
  }
  async remove(id: string) {
    const response = await fetch(`/api/projects?id=${encodeURIComponent(id)}`,{method:'DELETE'});
    if (!response.ok) throw new Error('Impossible de supprimer cette archive.');
  }
}
