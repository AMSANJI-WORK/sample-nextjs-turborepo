function origin(value: string | undefined, port: number) {
  const url = new URL(value ?? `http://127.0.0.1:${port}`);
  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  )
    throw new Error("Expected HTTP(S) origin");
  return url.origin;
}
export const fixture = origin(process.env.FIXTURE_ORIGIN, 3102);
export const shop = origin(process.env.SITE_ORIGIN, 3100);
export const admin = origin(process.env.ADMIN_ORIGIN, 3101);
