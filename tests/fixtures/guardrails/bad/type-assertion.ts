type Foo = { a: number };

export function cast(x: unknown): Foo {
  return x as Foo;
}
