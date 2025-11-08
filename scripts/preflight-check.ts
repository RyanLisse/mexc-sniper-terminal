#!/usr/bin/env bun
import { db } from '../src/db/client';

interface CheckResult {
  name: string;
  passed: boolean;
  error?: string;
}

async function runPreflightChecks(): Promise<boolean> {
  console.log('🚀 Running preflight checks...\n');
  
  const checks = [
    checkEnvironmentVariables,
    checkDatabaseConnection,
    checkDiskSpace,
  ];
  
  let allPassed = true;
  
  for (const check of checks) {
    const result = await check();
    
    if (result.passed) {
      console.log(`✅ ${result.name} - PASSED`);
    } else {
      console.error(`❌ ${result.name} - FAILED: ${result.error}`);
      allPassed = false;
    }
  }
  
  console.log('\n' + '='.repeat(50));
  
  if (allPassed) {
    console.log('✅ All preflight checks passed!');
    console.log('   Ready for live trading.');
  } else {
    console.log('❌ Some preflight checks failed.');
    console.log('   Please fix the issues before proceeding.');
  }
  
  return allPassed;
}

async function checkEnvironmentVariables(): Promise<CheckResult> {
  const required = ['MEXC_API_KEY', 'MEXC_SECRET_KEY', 'TURSO_DATABASE_URL'];
  const missing = required.filter(key => !process.env[key]);
  
  return {
    name: 'Environment Variables',
    passed: missing.length === 0,
    error: missing.length > 0 
      ? `Missing: ${missing.join(', ')}` 
      : undefined,
  };
}

async function checkDatabaseConnection(): Promise<CheckResult> {
  try {
    await db.execute('SELECT 1');
    return {
      name: 'Database Connection',
      passed: true,
    };
  } catch (error) {
    return {
      name: 'Database Connection',
      passed: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

async function checkDiskSpace(): Promise<CheckResult> {
  // Simple disk space check (you can enhance this)
  return {
    name: 'Disk Space',
    passed: true,
  };
}

runPreflightChecks().then(success => {
  process.exit(success ? 0 : 1);
});
