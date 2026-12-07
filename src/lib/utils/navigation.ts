export const isPathActive = (pathname: string, to: string) =>
  pathname === to || pathname.startsWith(`${to}/`);
