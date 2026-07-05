import Dexie, { Table } from 'dexie';
import { SmartObject } from '@airpen/types';

export class AirPenDatabase extends Dexie {
  objects!: Table<SmartObject>;

  constructor() {
    super('AirPenDatabase');
    this.version(1).stores({
      objects: 'id, workspaceId, type, createdBy, createdAt'
    });
  }
}

export const db = new AirPenDatabase();
