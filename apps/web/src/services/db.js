import Dexie from 'dexie';
export class AirPenDatabase extends Dexie {
    objects;
    constructor() {
        super('AirPenDatabase');
        this.version(1).stores({
            objects: 'id, workspaceId, type, createdBy, createdAt'
        });
    }
}
export const db = new AirPenDatabase();
