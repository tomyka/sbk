import { describe, expect, it } from 'vitest';
import { toCsv } from '../src/domain/csv';

describe('toCsv', () => {
  it('quotes separators, quotes and newlines and starts with a BOM for Excel', () => {
    const csv = toCsv(['a', 'b'], [['x;y', 'say "hi"'], ['line\nbreak', null]]);
    expect(csv).toBe('﻿a;b\r\n"x;y";"say ""hi"""\r\n"line\nbreak";\r\n');
  });
  it('neutralises spreadsheet formulas', () => {
    expect(toCsv(['a'], [['=SUM(1)']])).toBe("﻿a\r\n'=SUM(1)\r\n");
  });
});
