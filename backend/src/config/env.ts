import 'dotenv/config';

export const env = {
  port: Number(process.env.PORT ?? 3333),
  jwtSecret: process.env.JWT_SECRET ?? 'dev-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '12h',
  osrmUrl: (process.env.OSRM_URL ?? 'https://router.project-osrm.org').replace(/\/$/, ''),
  osrmProfile: process.env.OSRM_PROFILE ?? 'driving',
  publicUrl: (process.env.PUBLIC_URL ?? '').trim().replace(/\/$/, ''),
  dataDir: process.env.DATA_DIR ?? './data',
  smtp: {
    host: process.env.SMTP_HOST ?? '',
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER ?? '',
    pass: process.env.SMTP_PASS ?? '',
    from: process.env.SMTP_FROM ?? process.env.SMTP_USER ?? '',
  },
  uploadLimitBytes: 5 * 1024 * 1024,
} as const;
