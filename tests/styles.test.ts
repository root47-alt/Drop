/** The style sheets of the finished game are made small by a tool. What it breaks can only be seen there, so this test looks for it. */
import { globSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const SINGLE_STEPS = ['rotate', 'translate', 'scale'];

describe('style sheets', () => {
  it('keep rotate, translate and scale out of a rule with transform, or the tool drops one of them', () => {
    const mixed = allRules().filter(
      ({ properties }) =>
        properties.includes('transform') && SINGLE_STEPS.some((step) => properties.includes(step)),
    );
    expect(mixed.map(({ file, selector }) => `${file}: ${selector}`)).toEqual([]);
  });
});

interface Rule {
  file: string;
  selector: string;
  properties: string[];
}

function allRules(): Rule[] {
  return globSync('src/**/*.css').flatMap((file) => {
    const text = readFileSync(file, 'utf8').replace(/\/\*.*?\*\//gs, '');
    const innermostBlocks = [...text.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
    return innermostBlocks.map(([, selector, body]) => ({
      file,
      selector: selector.trim(),
      properties: body.split(';').map((line) => line.split(':')[0].trim()),
    }));
  });
}
