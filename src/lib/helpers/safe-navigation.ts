import first from 'lodash/first.js'
import isString from 'lodash/isString.js'
import isFunction from 'lodash/isFunction.js'
import uniqueId from 'lodash/uniqueId.js'
import debounce from 'lodash/debounce.js'
import cloneDeep from 'lodash/cloneDeep.js'
import toNumber from 'lodash/toNumber.js'
import startCase from 'lodash/startCase.js'
import toLower from 'lodash/toLower.js'
import unionBy from 'lodash/unionBy.js'

export {
  first,
  isString,
  isFunction,
  uniqueId,
  debounce,
  cloneDeep,
  toNumber,
  startCase, 
  toLower,
  unionBy
}

export function isNil<T>(value: T | undefined | null): value is undefined | null {
  return value === null || value === undefined
}

export function isDefined<T>(value: T | undefined | null): value is T {
  return !isNil(value)
}

export function defaultTo<T>(value: T | undefined | null, fallback: T): T {
  return isDefined(value) ? value : fallback
}

export function isEmpty<T extends { length: number }>(obj: T) {
  return obj.length < 1
}


export function validStrValue<T extends { length: number }>(obj: T | undefined | null): obj is T {
  return isDefined(obj) && !isEmpty(obj)
}

/** used for evaluating tri-state logic (true | false | undefined) */
export function is (pred?: boolean): boolean {
  return isDefined(pred) && pred
}

export function toArray<T>(obj: T | T[] | undefined | null): T[] {
  return isDefined(obj) ? Array.isArray(obj) ? obj : [obj] : []
}

export function safeArray<T>(arr: T[] | undefined | null): T[] {
  return isDefined(arr) ? arr : []
}

export function safeCallback <T>(f?: (e: T) => void, e?: T) {
  if (isDefined(f)) {
    if (isDefined(e)) {
      f(e)
    } else {
      (f as () => void)()
    }
  }
}

export function getIdFromParameters(params: Record<string, string | string[] | undefined>, name: string) {
  const value = params[name]
  if (!isDefined(value)) return undefined
  const val = Array.isArray(value) ? value[0] : value
  const num = Number(val)
  return !isNaN(num) ? num : undefined
}

export function chunkArray<T>(inputArray: T[], perChunk: number): T[][] {
  return inputArray.reduce<T[][]>((resultArray, item, index) => {
    const chunkIndex = Math.floor(index / perChunk);

    if (!resultArray[chunkIndex]) {
      resultArray[chunkIndex] = [];
    }

    resultArray[chunkIndex].push(item);

    return resultArray;
  }, [] as T[][]);
}

export function* chunks<T>(arr: T[], n: number): Generator<T[], void> {
  for (let i = 0; i < arr.length; i += n) {
    yield arr.slice(i, i + n);
  }
}

export const sanitizeHtml = (html: string): string => {
  // Remove script tags and contents
  let sanitized = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  // Remove on* event attributes
  sanitized = sanitized.replace(/\s+on\w+\s*=\s*("[^"]*"|'[^']*'|[^>\s]+)/gi, '');
  // Remove javascript: URLs
  sanitized = sanitized.replace(/javascript:/gi, '');
  return sanitized;
};