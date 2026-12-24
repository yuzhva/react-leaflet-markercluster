import {
  defineConfig,
  eslintMainsetConfig,
} from '@mainset/dev-stack-fe/eslint';
import { globalIgnores } from 'eslint/config';

export default defineConfig([
  ...eslintMainsetConfig,
  {
    rules: {
      // NOTE: JSX compiles to the automatic runtime (tsconfig's `react-jsx`)
      'react/react-in-jsx-scope': 'off',
    },
  },
  globalIgnores([
    'storybook-static',
    '**/playwright-report',
    '**/test-results',
  ]),
]);
