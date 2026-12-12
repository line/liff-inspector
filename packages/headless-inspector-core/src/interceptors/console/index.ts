import { ConsoleType, InspectorEventEmitter } from '../../types';

export const consoleHandlerFactory = (
  emitter: InspectorEventEmitter
): (<T extends ConsoleType>(type: T) => ProxyHandler<Console[T]>) => {
  const createHandler = <T extends ConsoleType>(
    type: T
  ): ProxyHandler<Console[T]> => ({
    apply: function (target, thisArg, argumentsList) {
      const timestamp = Date.now();
      emitter.emit('consoleAPIHasBeenCalled', {
        argumentsList,
        type,
        timestamp,
      });
      return Reflect.apply(target, thisArg, argumentsList);
    },
  });

  return createHandler;
};

/**
 * Console methods forwarded to the inspector.
 *
 * This covers every `Console` method that has a corresponding
 * `Runtime.consoleAPICalled` type in the Chrome DevTools Protocol.
 * `countReset`, `time`, `timeLog` and `timeStamp` have no CDP
 * equivalent, so they are intentionally not intercepted yet.
 */
export const supportedConsoleTypes: ConsoleType[] = [
  'log',
  'error',
  'warn',
  'info',
  'debug',
  'assert',
  'clear',
  'count',
  'dir',
  'dirxml',
  'table',
  'trace',
  'group',
  'groupCollapsed',
  'groupEnd',
  'timeEnd',
];

export const interceptConsole = (emitter: InspectorEventEmitter): void => {
  const createHandler = consoleHandlerFactory(emitter);
  const intercept = <T extends ConsoleType>(type: T): void => {
    const original = console[type];
    // Some environments (e.g. older WebViews) may not implement
    // every console method; skip those instead of throwing.
    if (typeof original !== 'function') return;
    console[type] = new Proxy(original, createHandler(type));
  };
  supportedConsoleTypes.forEach(intercept);
};
