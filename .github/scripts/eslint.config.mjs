import { createRequire } from 'node:module'
const ts = createRequire(import.meta.url)('typescript-eslint')

export default [
  ...ts.configs.recommended,
  {
    files: ['**/*.{ts,tsx,mts,cts}'],
    rules: {
      'no-unreachable': 'error',
      'no-empty': ['error', { allowEmptyCatch: false }],
      '@typescript-eslint/no-unused-vars': 'error',
      complexity: ['error', 20],
      'no-restricted-syntax': [
        'error',
        { selector: 'CatchClause > BlockStatement[body.length=0]', message: 'Obravnavaj izjemo.' },
        { selector: 'CallExpression[callee.object.name=/^(it|test|describe)$/][callee.property.name=/^(skip|only|todo)$/]', message: 'Ne izločaj testov.' },
        { selector: 'ThrowStatement > NewExpression[callee.name="NotImplementedError"]', message: 'Dokončaj implementacijo.' },
      ],
    },
  },
]
