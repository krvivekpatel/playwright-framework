import { test as pageTest } from './pageFixtures';
import * as path from 'path';
import * as fs from 'fs';

export interface UserData {
  username: string;
  password: string;
  role: string;
  description?: string;
}

export interface Users {
  admin: UserData;
  invalid: UserData;
}

export interface TestData {
  errorMessages: {
    invalidCredentials: string;
    emptyUsername: string;
    emptyPassword: string;
  };
  dashboardTitle: string;
  loginPath: string;
}

type DataFixtures = {
  users: Users;
  testData: TestData;
};

function loadJSON<T>(relativePath: string): T {
  const absolutePath = path.resolve(__dirname, '..', relativePath);
  if (!fs.existsSync(absolutePath)) {
    throw new Error(`Test data file not found: ${absolutePath}`);
  }
  return JSON.parse(fs.readFileSync(absolutePath, 'utf-8')) as T;
}

export const test = pageTest.extend<DataFixtures>({
  users: async ({}, use) => {
    await use(loadJSON<Users>('data/users.json'));
  },
  testData: async ({}, use) => {
    await use(loadJSON<TestData>('data/testData.json'));
  },
});

export { expect } from '@playwright/test';
