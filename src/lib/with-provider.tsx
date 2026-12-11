import React from "react";

interface Props {
  children: React.ReactNode;
}

/**
 * Composes multiple providers into a single wrapper component.
 * Simpler and more readable than the curried HOC pattern.
 */
export const withProviders = (...Providers: React.FC<Props>[]) => (
  Component: React.ComponentType
): React.FC<{children?: React.ReactNode}> => {
  return function ProviderWrappedComponent(props: {children?: React.ReactNode}) {
    let element = <Component {...props as any} />;
    // Wrap from innermost to outermost (reverse order so first provider is outermost)
    for (let i = Providers.length - 1; i >= 0; i--) {
      const Provider = Providers[i];
      element = <Provider>{element}</Provider>;
    }
    return element;
  };
};

export const withProvider = (Provider: React.FC<Props>) => (
  Component: React.ComponentType
): React.FC<{children?: React.ReactNode}> => {
  return function ProviderWrappedComponent(props: {children?: React.ReactNode}) {
    return (
      <Provider>
        <Component {...props as any} />
      </Provider>
    );
  };
};
