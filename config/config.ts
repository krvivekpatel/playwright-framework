import * as dotenv from 'dotenv';
import * as path from 'path';
import * as fs from 'fs';

dotenv.config();

export type Environment = 'dev' | 'qa' | 'prod';

export interface EnvConfig {
  baseUrl: string;
  apiBaseUrl: string;
  timeout: number;
  retries: number;
  workers: number;
  headless: boolean;
  slowMo: number;
}

function loadEnvConfig(env: Environment): EnvConfig {
  const configPath = path.resolve(__dirname, `env/${env}.json`);
  if (!fs.existsSync(configPath)) {
    throw new Error(`Environment config not found: ${configPath}`);
  }
  return JSON.parse(fs.readFileSync(configPath, 'utf-8')) as EnvConfig;
}

const ENV = (process.env.ENV as Environment) ?? 'dev';
const envConfig = loadEnvConfig(ENV);

export const config = {
  env: ENV,
  baseUrl: process.env.BASE_URL ?? envConfig.baseUrl,
  apiBaseUrl: process.env.API_BASE_URL ?? envConfig.apiBaseUrl,
  timeout: Number(process.env.TIMEOUT) || envConfig.timeout,
  retries: Number(process.env.RETRIES) || envConfig.retries,
  workers: Number(process.env.WORKERS) || envConfig.workers,
  headless: process.env.HEADLESS !== 'false' ? envConfig.headless : false,
  slowMo: Number(process.env.SLOW_MO) || envConfig.slowMo,
} as const;

export default config;
