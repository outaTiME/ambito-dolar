// @ts-nocheck
const { defineConfig } = require('eslint/config');
const nativeConfig = require('eslint-config-universe/flat/native.js');
const nodeConfig = require('eslint-config-universe/flat/node.js');

module.exports = (async () => {
  const astro = (await import('eslint-plugin-astro')).default;
  return defineConfig([
    {
      ignores: [
        '.sst/**',
        '**/sst-env.d.ts',
        '**/dist/**',
        '**/build/**',
        '**/web-build/**',
        '**/android/**',
        '**/ios/**',
        '**/.expo/**',
        '**/.astro/**',
      ],
    },
    { extends: [nodeConfig] },
    {
      files: ['packages/client/**/*.{js,jsx,ts,tsx}'],
      extends: [nativeConfig],
      // react-hooks ships React Compiler rules
      // they false-positive on Reanimated shared values and intentional ref/effect patterns
      rules: {
        'react-hooks/immutability': 'off',
        'react-hooks/refs': 'off',
        'react-hooks/set-state-in-effect': 'off',
        'react-hooks/purity': 'off',
        // the compiler skips an anonymous component
        'import/no-anonymous-default-export': ['error', { allowObject: true }],
      },
    },
    {
      files: ['packages/website/**/*.astro'],
      extends: [astro.configs['flat/recommended']],
    },
    // every if/else/for/while braced, single line bodies included
    { rules: { curly: ['error', 'all'] } },
    // tsc skips the files marked @ts-nocheck, an unknown name only fails here
    {
      files: ['packages/**/*.{js,jsx,ts,tsx}'],
      rules: { 'no-undef': 'error' },
    },
  ]);
})();
