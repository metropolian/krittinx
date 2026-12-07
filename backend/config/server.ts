export default ({ env }: { env: ((key: string, fallback?: string) => string) & { int: (key: string, fallback: number) => number } }) => ({
  host: env("HOST", "0.0.0.0"),
  port: env.int("PORT", 1337),
  app: {
    keys: env("APP_KEYS", "krittinKeyA,krittinKeyB").split(","),
  },
});
