import { type Project, type ProjectRepository, isProject } from '@/domain/project';
import { seedProjects } from '@/domain/seeds';

/** Active repository: no fetch, account, or connectivity dependency. Images live in the document as compressed local data URLs. */
export class LocalOnlyRepository implements ProjectRepository {
  private connection?: Promise<IDBDatabase>;
  private open(): Promise<IDBDatabase> {
    if (!this.connection) this.connection = new Promise((resolve,reject)=>{
      const request = indexedDB.open('frame-studio',1);
      request.onupgradeneeded = ()=>request.result.createObjectStore('projects',{keyPath:'id'});
      request.onsuccess = ()=>resolve(request.result);
      request.onerror = ()=>reject(request.error);
    });
    return this.connection;
  }
  private async request<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore)=>IDBRequest<T>): Promise<T> {
    const db = await this.open();
    return new Promise((resolve,reject)=>{
      const tx = db.transaction('projects',mode), request = action(tx.objectStore('projects'));
      tx.oncomplete = ()=>resolve(request.result);
      tx.onerror = ()=>reject(tx.error ?? request.error);
      tx.onabort = ()=>reject(tx.error ?? new Error('Stockage local indisponible'));
    });
  }
  async list() { const projects = await this.request<Project[]>('readonly',s=>s.getAll()); return projects.filter(isProject).sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt)); }
  async get(id: string) { return this.request<Project | undefined>('readonly',s=>s.get(id)); }
  async save(project: Project) { await this.request('readwrite',s=>s.put(project)); }
  async remove(id: string) { await this.request('readwrite',s=>s.delete(id)); }
  async initialize() {
    const projects = await this.list();
    if (projects.length || localStorage.getItem('frame-initialized')) return projects;
    const seeds = seedProjects();
    for (const p of seeds) await this.save(p);
    localStorage.setItem('frame-initialized','1');
    return seeds;
  }
}
export const localRepository = new LocalOnlyRepository();
