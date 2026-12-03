import { INITIAL_ZUUM_DATA } from '../data/seedData';
import { ZuumDatabaseState } from '../types/zuum';

const STORAGE_KEY = 'zuum_jaguaruana_db_v2';

/**
 * Arquitetura desacoplada preparada para integração futura com Firebase (Firestore/Auth)
 * ou Supabase (Postgres/Auth). No protótipo demonstrativo, os dados são persistidos
 * localmente via localStorage para permitir testes imediatos sem cobranças ou credenciais.
 */
export interface IZuumRepository {
  load(): ZuumDatabaseState;
  save(state: ZuumDatabaseState): void;
  reset(): ZuumDatabaseState;
}

class LocalDemoZuumRepository implements IZuumRepository {
  load(): ZuumDatabaseState {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seeded = structuredClone(INITIAL_ZUUM_DATA);
        this.save(seeded);
        return seeded;
      }
      return JSON.parse(raw) as ZuumDatabaseState;
    } catch {
      return structuredClone(INITIAL_ZUUM_DATA);
    }
  }

  save(state: ZuumDatabaseState): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted browsing contexts
    }
  }

  reset(): ZuumDatabaseState {
    const fresh = structuredClone(INITIAL_ZUUM_DATA);
    this.save(fresh);
    return fresh;
  }
}

export const zuumRepository: IZuumRepository = new LocalDemoZuumRepository();
