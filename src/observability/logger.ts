import pino from 'pino';
import { config } from '../utils/config';

export interface Logger {
  info: (obj: Record<string, unknown>, msg?: string) => void;
  error: (obj: Record<string, unknown>, msg?: string) => void;
  warn: (obj: Record<string, unknown>, msg?: string) => void;
  debug: (obj: Record<string, unknown>, msg?: string) => void;
}

let loggerInstance: pino.Logger | null = null;

export function createLogger(name: string): Logger {
  if (!loggerInstance) {
    loggerInstance = pino({
      name,
      level: config.monitoring.logLevel,
      transport:
        process.env.NODE_ENV !== 'production'
          ? {
              target: 'pino-pretty',
              options: {
                colorize: true,
                translateTime: 'HH:MM:ss.l',
                ignore: 'pid,hostname',
              },
            }
          : undefined,
    });
  }

  return loggerInstance.child({ component: name });
}

export function getLogger(name: string): Logger {
  return createLogger(name);
}

