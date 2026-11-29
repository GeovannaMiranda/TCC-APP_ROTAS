import { createContext, useContext } from 'react';

export function createSafeContext<T>(name: string) {
  const Context = createContext<T | undefined>(undefined);
  Context.displayName = name;

  const useSafeContext = (): T => {
    const value = useContext(Context);
    if (value === undefined) throw new Error(`use${name} precisa estar dentro de ${name}Provider.`);
    return value;
  };

  return [Context.Provider, useSafeContext] as const;
}
