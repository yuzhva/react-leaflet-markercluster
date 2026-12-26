import {
  defineConfig,
  eslintMainsetConfig,
} from '@mainset/dev-stack-fe/eslint';
import { globalIgnores } from 'eslint/config';

export default defineConfig([
  ...eslintMainsetConfig,
  globalIgnores([
    'storybook-static',
    '**/playwright-report',
    '**/test-results',
  ]),
]);
