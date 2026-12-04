import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';
import {getBasePath} from './assets';

interface RouterContextValue {
  pathname: string;
  navigate: (to: string) => void;
}

const RouterContext = createContext<RouterContextValue | null>(null);

function normalizeRoutePath(path: string): string {
  const basePath = getBasePath();
  let route = path || '/';
  if (basePath && (route === basePath || route.startsWith(`${basePath}/`))) {
    route = route.slice(basePath.length) || '/';
  }
  if (!route || route === '/') return '/';
  const cleaned = route.replace(/\/+$/, '');
  return cleaned.startsWith('/') ? cleaned : `/${cleaned}`;
}

export function withBasePath(route: string): string {
  const normalized = normalizeRoutePath(route);
  const basePath = getBasePath();
  if (!basePath) return normalized;
  return normalized === '/' ? `${basePath}/` : `${basePath}${normalized}`;
}

export function RouterProvider({children}: {children: ReactNode}) {
  const [pathname, setPathname] = useState<string>(() => {
    if (typeof window === 'undefined') return '/';
    return normalizeRoutePath(window.location.pathname);
  });

  useEffect(() => {
    const handlePopState = () => {
      setPathname(normalizeRoutePath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback(
    (to: string) => {
      const target = normalizeRoutePath(to);
      if (target === pathname) {
        window.scrollTo({top: 0, behavior: 'smooth'});
        return;
      }
      window.history.pushState({}, '', withBasePath(target));
      setPathname(target);
      window.scrollTo({top: 0, behavior: 'instant' as ScrollBehavior});
    },
    [pathname]
  );

  return <RouterContext.Provider value={{pathname, navigate}}>{children}</RouterContext.Provider>;
}

export function useRouter() {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error('useRouter must be used within a RouterProvider');
  }
  return ctx;
}

interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  to: string;
}

export function Link({to, onClick, children, ...rest}: LinkProps) {
  const {navigate} = useRouter();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (onClick) {
      onClick(event);
    }
    if (
      event.defaultPrevented ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      rest.target === '_blank'
    ) {
      return;
    }
    event.preventDefault();
    navigate(to);
  };

  return (
    <a href={withBasePath(to)} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
}
