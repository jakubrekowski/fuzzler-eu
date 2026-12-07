/** Recursive shape of a dictionary: same keys, strings widened, formatter signatures kept. */
export type Shape<T> = {
  [K in keyof T]: T[K] extends (...args: infer A) => infer R
    ? (...args: A) => R
    : T[K] extends string
      ? string
      : Shape<T[K]>
}
