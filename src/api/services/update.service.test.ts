import { describe, it, expect } from 'vitest';
import { UpdateService } from './update.service';

describe('UpdateService default current version', () => {
  it('uses 4.5.1 as the default current version', () => {
    const service = new UpdateService();
    expect(service.getCurrentVersion()).toBe('4.5.1');
  });
});
