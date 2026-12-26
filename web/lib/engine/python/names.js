import 'server-only';
import { ORIGINAL_TESTS } from './festpass-files.js';
export const ORIGINAL_TEST_NAMES = [...ORIGINAL_TESTS.matchAll(/^def (test_\w+)\s*\(/gm)].map((m) => m[1]);
