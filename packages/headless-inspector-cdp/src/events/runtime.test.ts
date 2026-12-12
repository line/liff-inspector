import { toCDPConsoleType } from './runtime';

describe('toCDPConsoleType', () => {
  it('maps console methods to CDP console types', () => {
    expect(toCDPConsoleType('log')).toBe('log');
    expect(toCDPConsoleType('debug')).toBe('debug');
    expect(toCDPConsoleType('assert')).toBe('assert');
    expect(toCDPConsoleType('clear')).toBe('clear');
    expect(toCDPConsoleType('count')).toBe('count');
    expect(toCDPConsoleType('dir')).toBe('dir');
    expect(toCDPConsoleType('dirxml')).toBe('dirxml');
    expect(toCDPConsoleType('table')).toBe('table');
    expect(toCDPConsoleType('trace')).toBe('trace');
    expect(toCDPConsoleType('timeEnd')).toBe('timeEnd');
    expect(toCDPConsoleType('warn')).toBe('warning');
    expect(toCDPConsoleType('group')).toBe('startGroup');
    expect(toCDPConsoleType('groupCollapsed')).toBe('startGroupCollapsed');
    expect(toCDPConsoleType('groupEnd')).toBe('endGroup');
  });

  it('throws for methods without a CDP equivalent', () => {
    expect(() => toCDPConsoleType('countReset')).toThrow(
      'console.countReset is not supported yet'
    );
    expect(() => toCDPConsoleType('time')).toThrow(
      'console.time is not supported yet'
    );
    expect(() => toCDPConsoleType('timeLog')).toThrow(
      'console.timeLog is not supported yet'
    );
    expect(() => toCDPConsoleType('timeStamp')).toThrow(
      'console.timeStamp is not supported yet'
    );
  });
});
