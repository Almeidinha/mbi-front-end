import { describe, it, expect } from 'vitest';
import { spaceValidator } from '@/lib/helpers/validators';

describe('spaceValidator', () => {
  it('resolves for empty / optional values', async () => {
    await expect(spaceValidator({}, undefined)).resolves.toBeUndefined();
    await expect(spaceValidator({}, null)).resolves.toBeUndefined();
    await expect(spaceValidator({}, '')).resolves.toBeUndefined();
  });

  it('resolves for values without spaces', async () => {
    await expect(spaceValidator({}, 'abc')).resolves.toBeUndefined();
    await expect(spaceValidator({}, 'a-b_c')).resolves.toBeUndefined();
  });

  it('rejects values containing spaces', async () => {
    await expect(spaceValidator({}, 'a b')).rejects.toThrow('No spaces allowed');
  });
});
