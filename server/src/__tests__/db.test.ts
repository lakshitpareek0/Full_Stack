import { describe, it, expect, afterAll } from 'vitest';
import { db } from '../config/database.js';

describe('Database Connection Module', () => {
  afterAll(async () => {
    await db.disconnect();
  });

  it('provides database connection status inspection', () => {
    const status = db.getStatus();
    expect(status).toBeDefined();
    expect(typeof status.connected).toBe('boolean');
    expect(typeof status.readyState).toBe('number');
    expect(typeof status.stateDescription).toBe('string');
  });
});
