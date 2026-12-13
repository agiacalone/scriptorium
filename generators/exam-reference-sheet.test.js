import { describe, it, expect } from 'vitest';
import { blankOut, isTakeawaySlot, renderCitation, generateExamReferenceSheet } from './exam-reference-sheet.js';

describe('blankOut', () => {
  it('empties every blank and never prints an answer', () => {
    expect(blankOut('A _______ and a _______.')).toBe('A \\_\\_\\_\\_\\_\\_ and a \\_\\_\\_\\_\\_\\_.');
  });
  it('collapses a run of adjacent blanks into one', () => {
    expect(blankOut('a _______ _______ sign it')).toBe('a \\_\\_\\_\\_\\_\\_ sign it');
  });
  it('closes the gap before trailing punctuation or a suffix', () => {
    expect(blankOut('grows _______ ; fills _______ , a _______ -byte tag')).toBe('grows \\_\\_\\_\\_\\_\\_; fills \\_\\_\\_\\_\\_\\_, a \\_\\_\\_\\_\\_\\_-byte tag');
  });
  it('leaves a blank bare inside a code span, where a backslash would print', () => {
    expect(blankOut('call `_______()` on _______')).toBe('call `______()` on \\_\\_\\_\\_\\_\\_');
    expect(blankOut('`[saved _______] [saved _______]`')).toBe('`[saved ______] [saved ______]`');
  });
});

describe('isTakeawaySlot', () => {
  const item = (text, answer) => ({ text, tags: new Set(['blank']), fields: new Map([['answer', answer]]) });
  it('flags a trailing colon blank whose answer is commentary', () => {
    expect(isTakeawaySlot(item('Salt is public; its job is per-account work: _______.', 'salt = uniqueness tag, not secrecy'))).toBe(true);
  });
  it('keeps a colon blank whose answer is a term', () => {
    expect(isTakeawaySlot(item('Run natively and trap privileged instructions: _______.', 'trap-and-emulate'))).toBe(false);
  });
  it('keeps a blank that is not at the end, or one of several', () => {
    expect(isTakeawaySlot(item('A _______ is the hypervisor.', 'virtual machine monitor here'))).toBe(false);
    expect(isTakeawaySlot(item('Phases: _______ then _______: _______.', 'a; b; one two three'))).toBe(false);
  });
  it('drops takeaway slots from the sheet', () => {
    const blanks = [item('Real blank _______ here.', 'x'), item('Fact stated: _______.', 'a long takeaway line')];
    blanks.forEach((b) => b.fields.set('citation', 'OSTEP 39'));
    const parsed = { frontmatter: { title: 'T' }, byRole: new Map(), bySection: new Map([['I', blanks]]), body: '## I. One' };
    const md = generateExamReferenceSheet([{ parsed }], {});
    expect(md).toContain('Real blank');
    expect(md).not.toContain('Fact stated');
  });
});

describe('renderCitation', () => {
  it('links OSTEP chapters to their PDF', () => {
    expect(renderCitation('OSTEP 26').md).toBe('[OSTEP 26](https://pages.cs.wisc.edu/~remzi/OSTEP/threads-intro.pdf)');
  });
  it('maps a retired textbook to lecture notes', () => {
    expect(renderCitation('Stallings & Brown 21.3', { retiredCitation: 'Stallings' }).md).toBe('Lecture notes');
  });
  it('links RFCs and current NIST SP revisions', () => {
    expect(renderCitation('RFC 2104').md).toBe('[RFC 2104](https://www.rfc-editor.org/rfc/rfc2104)');
    expect(renderCitation('NIST SP 800-67').md).toContain('NIST.SP.800-67r2');
  });
  it('maps reading-list question numbers to lecture notes', () => {
    expect(renderCitation('Reading Q7').md).toBe('Lecture notes');
    expect(renderCitation('study Q0').md).toBe('Lecture notes');
  });
  it('links SP 800-63B to its current revision', () => {
    expect(renderCitation('NIST SP 800-63B').md).toContain('NIST.SP.800-63B-4');
  });
  it('leaves unknown sources as plain text', () => {
    expect(renderCitation('Shannon 1949').md).toBe('Shannon 1949');
  });
});

describe('generateExamReferenceSheet', () => {
  it('prints the exam date and when/where line', () => {
    const parsed = { frontmatter: { title: 'T' }, byRole: new Map(), bySection: new Map(), body: '' };
    const md = generateExamReferenceSheet([{ parsed }], { examDate: '2026-09-29', examWhen: 'Tue Sep 29, in class' });
    expect(md).toContain('exam-date: 2026-09-29');
    expect(md).toContain('**Exam:** Tue Sep 29, in class');
  });
});

describe('what to bring', () => {
  const parsed = { frontmatter: { title: 'T' }, byRole: new Map(), bySection: new Map(), body: '' };
  it('prints the list as a callout under the Exam line', () => {
    const md = generateExamReferenceSheet([{ parsed }], { examWhen: 'Tue', bring: ['Student ID', 'Pencil'] });
    expect(md).toMatch(/\*\*Exam:\*\* Tue\n\n> \[!important\] What to bring to the exam\n>\n> - Student ID\n> - Pencil/);
  });
  it('omits the callout when the list is empty', () => {
    expect(generateExamReferenceSheet([{ parsed }], {})).not.toContain('What to bring');
  });
});

describe('citation-urls', () => {
  const item = (citation) => ({ text: 'A _______ fact.', tags: new Set(['blank']), fields: new Map([['citation', citation]]) });
  const urls = new Map([['stevens et al., "shattered," 2017', 'https://shattered.io']]);

  it('links a citation the frontmatter maps to a URL', () => {
    expect(renderCitation('Stevens et al., "SHAttered," 2017', { citationUrls: urls }).md)
      .toBe('[Stevens et al., "SHAttered," 2017](https://shattered.io)');
  });
  it('leaves an unmapped citation as plain text', () => {
    expect(renderCitation('Schneier 1999', { citationUrls: urls }).md).toBe('Schneier 1999');
  });
  it('reads the map from the lecture frontmatter and lists the source once', () => {
    const parsed = {
      frontmatter: {
        title: 'Encryption',
        raw: { 'citation-urls': [{ citation: 'Stevens et al., "SHAttered," 2017', url: 'https://shattered.io' }] },
      },
      byRole: new Map(),
      bySection: new Map([['V', [item('Stevens et al., "SHAttered," 2017'), item('Stevens et al., "SHAttered," 2017; FIPS 180-4')]]]),
      body: '## V. Cryptographic Hash Functions\n',
    };
    const md = generateExamReferenceSheet([{ parsed }], {});
    const read = md.split('\n').find((l) => l.startsWith('*Read:*'));
    expect(read).toBe('*Read:* [Stevens et al., "SHAttered," 2017](https://shattered.io) · [FIPS 180-4](https://doi.org/10.6028/NIST.FIPS.180-4)');
  });
});
