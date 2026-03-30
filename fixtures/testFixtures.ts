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
  standard: UserData;
  lockedOut: UserData;
  problem: UserData;
  performanceGlitch: UserData;
}

export interface CheckoutData {
  firstName: string;
  lastName: string;
  zipCode: string;
}

export interface ProductData {
  name: string;
  price: number;
}

export interface TestData {
  checkout: CheckoutData;
  products: ProductData[];
  errorMessages: {
    lockedOut: string;
    emptyUsername: string;
    emptyPassword: string;
  };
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
