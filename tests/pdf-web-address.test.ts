import { describe, expect, it } from 'vitest';
import { formatWebAddressForPdf } from '../src/utils/pdf/webAddress';

describe('PDF web address formatting', () => {
  it('removes HTTP(S) and the standard www prefix', () => {
    expect(formatWebAddressForPdf('http://www.example.org')).toBe('example.org');
    expect(formatWebAddressForPdf('https://www.example.org/path')).toBe('example.org/path');
  });

  it('keeps subdomains while removing the protocol', () => {
    expect(formatWebAddressForPdf('https://portal.example.org')).toBe('portal.example.org');
  });

  it('formats addresses without a protocol and handles missing values', () => {
    expect(formatWebAddressForPdf('www.example.org')).toBe('example.org');
    expect(formatWebAddressForPdf(undefined)).toBe('');
  });
});
