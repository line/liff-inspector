import { evemitter } from '../../evemitter';
import { DebugEventMap } from '../../types';
import {
  consoleHandlerFactory,
  interceptConsole,
  supportedConsoleTypes,
} from '.';

describe('consoleHandlerFactory', () => {
  it('should intercept conosle api and emit consoleAPIHasBeenCalled event', () => {
    const emitter = evemitter<DebugEventMap>();
    const createHandler = consoleHandlerFactory(emitter);
    const log = new Proxy(console.log, createHandler('log'));
    emitter.on(
      'consoleAPIHasBeenCalled',
      ({ argumentsList, type, timestamp }) => {
        expect(type).toBe('log');
        expect(argumentsList).toStrictEqual(['for test', 1, 2, true]);
        expect(timestamp).toBeDefined();
      }
    );
    log('for test', 1, 2, true);
  });
});

describe('interceptConsole', () => {
  const types = supportedConsoleTypes;
  const originals = new Map<string, unknown>();

  beforeEach(() => {
    types.forEach((type) => originals.set(type, console[type]));
  });

  afterEach(() => {
    types.forEach((type) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (console as any)[type] = originals.get(type);
    });
  });

  it('should intercept console APIs beyond log/error/warn/info', () => {
    const emitter = evemitter<DebugEventMap>();
    const seen: string[] = [];
    emitter.on('consoleAPIHasBeenCalled', ({ type }) => {
      seen.push(type);
    });

    interceptConsole(emitter);
    console.debug('debug message');
    console.assert(false, 'assertion failed');
    console.count('counter');
    console.group('group');
    console.groupEnd();
    console.table([{ a: 1 }]);
    console.timeEnd('timer');

    expect(
      seen.filter((type) =>
        [
          'debug',
          'assert',
          'count',
          'group',
          'groupEnd',
          'table',
          'timeEnd',
        ].includes(type)
      )
    ).toStrictEqual([
      'debug',
      'assert',
      'count',
      'group',
      'groupEnd',
      'table',
      'timeEnd',
    ]);
  });
});
