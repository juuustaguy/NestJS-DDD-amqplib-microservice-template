// @ts-check
import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import stylistic from '@stylistic/eslint-plugin';
import eslintPluginImport from 'eslint-plugin-import';
import eslintPluginUnicorn from 'eslint-plugin-unicorn';

export default tseslint.config(
  {
    ignores: ['dist/**', 'node_modules/**', 'coverage/**', 'test/jest-e2e.config.ts'],
  },
  {
    files: ['test/**/*.ts', 'jest.config.ts', 'jest.setup.ts', '**/jest-e2e.config.ts'],
    rules: {
      '@typescript-eslint/no-require-imports': 'off',
      '@typescript-eslint/no-var-requires': 'off',
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/naming-convention': 'off',
    },
  },
  {
    // Extended setup for *.ts files
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      ...tseslint.configs.recommendedTypeChecked, // Linting with Type Information: https://typescript-eslint.io/getting-started/typed-linting/
      ...tseslint.configs.stylistic,
    ],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'warn', // TODO: switch to 'error'
      '@typescript-eslint/no-unsafe-member-access': 'warn', // TODO: switch to 'error'
      '@typescript-eslint/no-unsafe-return': 'warn', // TODO: switch to 'error'
      '@typescript-eslint/no-unsafe-assignment': 'error',
      'no-prototype-builtins': 'warn', // TODO: switch to 'error'
      '@typescript-eslint/no-misused-promises': 'warn', // TODO: switch to 'error'
      '@typescript-eslint/no-deprecated': 'warn', // TODO: switch to 'error'
      '@typescript-eslint/no-base-to-string': 'off', // TODO: switch to 'error'
      '@typescript-eslint/prefer-promise-reject-errors': 'off', // TODO: switch to 'error'
      '@typescript-eslint/restrict-plus-operands': 'off', // TODO: switch to 'error'
      '@typescript-eslint/restrict-template-expressions': 'off', // TODO: switch to 'error'
      '@typescript-eslint/consistent-type-definitions': 'off', // TODO: switch to 'error'
      '@typescript-eslint/no-redundant-type-constituents': 'error',
      '@typescript-eslint/no-unsafe-call': 'error',
      'no-useless-escape': 'error',
      '@typescript-eslint/no-unsafe-enum-comparison': 'error',
      '@typescript-eslint/array-type': 'error',
      '@typescript-eslint/await-thenable': 'error',
      '@typescript-eslint/ban-tslint-comment': 'error',
      '@typescript-eslint/consistent-indexed-object-style': 'off',
      '@typescript-eslint/consistent-type-assertions': 'error',
      '@typescript-eslint/explicit-function-return-type': [
        'error',
        {
          allowExpressions: true,
          allowTypedFunctionExpressions: true,
          allowHigherOrderFunctions: true,
          allowDirectConstAssertionInArrowFunctions: true,
          allowConciseArrowFunctionExpressionsStartingWithVoid: false
        }
      ],
      '@typescript-eslint/explicit-member-accessibility': [
        'error',
        {
          accessibility: 'explicit',
          overrides: {
            constructors: 'no-public',
            accessors: 'off'
          }
        }
      ],
      '@typescript-eslint/explicit-module-boundary-types': [
        'error',
        {
          allowArgumentsExplicitlyTypedAsAny: true,
          allowDirectConstAssertionInArrowFunctions: true,
          allowedNames: [],
          allowHigherOrderFunctions: true,
          allowTypedFunctionExpressions: true
        }
      ],
      '@typescript-eslint/member-ordering': 'off',
      '@typescript-eslint/naming-convention': [
        'error',
        {
          selector: 'default',
          format: [
            'camelCase'
          ]
        },
        {
          selector: 'typeLike',
          format: [
            'PascalCase'
          ]
        },
        {
          selector: 'variable',
          modifiers: [
            'exported'
          ],
          format: [
            'camelCase',
            'PascalCase',
            'UPPER_CASE'
          ]
        },
        {
          selector: [
            'typeProperty',
            'objectLiteralMethod'
          ],
          modifiers: [
            'public'
          ],
          format: [
            'camelCase',
            'snake_case'
          ]
        },
        {
          selector: 'enumMember',
          format: [
            'camelCase',
            'snake_case',
            'UPPER_CASE'
          ]
        },
        {
          selector: 'objectLiteralProperty',
          modifiers: [
            'public'
          ],
          format: [
            'camelCase',
            'snake_case',
            'UPPER_CASE'
          ]
        }
      ],
      '@typescript-eslint/no-empty-function': 'warn',
      '@typescript-eslint/no-empty-interface': 'error',
      '@typescript-eslint/no-empty-object-type': 'error',
      '@typescript-eslint/no-floating-promises': [
        'error',
        {
          allowForKnownSafeCalls: [
            { from: 'package', name: ['navigate'], package: '@angular/router' },
            {
              from: 'package', package: 'jasmine',
              name: [
                'toBe', 'toBeNull', 'toContain', 'toBeCloseTo', 'toBeUndefined', 'toBeDefined', 'toEqual', 'toBeFalsy', 'toBeTruthy',
                'toHaveBeenCalled', 'toHaveBeenCalledTimes', 'toThrowError', 'toBeGreaterThan'
              ],
            }
          ]
        }
      ],
      '@typescript-eslint/no-for-in-array': 'error',
      '@typescript-eslint/no-inferrable-types': [
        'error',
        {
          ignoreParameters: true
        }
      ],
      '@typescript-eslint/no-namespace': 'error',
      '@typescript-eslint/no-shadow': 'error',
      '@typescript-eslint/no-unnecessary-boolean-literal-compare': 'off',
      '@typescript-eslint/no-unnecessary-type-assertion': 'error',
      '@typescript-eslint/no-unsafe-argument': 'warn',
      '@typescript-eslint/no-unsafe-function-type': 'error',
      '@typescript-eslint/no-unused-expressions': [
        'error',
        {
          allowTernary: true
        }
      ],
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_.*$|next$'
        }
      ],
      '@typescript-eslint/no-var-requires': 'error',
      '@typescript-eslint/no-wrapper-object-types': 'error',
      '@typescript-eslint/prefer-as-const': 'error',
      '@typescript-eslint/prefer-function-type': 'error',
      '@typescript-eslint/require-await': 'error',
      '@typescript-eslint/unbound-method': 'off',
      'arrow-body-style': 'error',
      eqeqeq: 'error',
      'id-blacklist': 'error',
      'no-bitwise': 'off',
      'no-case-declarations': 'error',
      'no-console': 'error',
      'no-shadow': 'off',
      'no-template-curly-in-string': 'error',
      'no-underscore-dangle': [
        'error',
        {
          allow: [
            '__simulateChange',
            '__simulateTouch'
          ]
        }
      ],
      'prefer-arrow/prefer-arrow-functions': 'off',
      'prefer-const': [
        'error',
        {
          destructuring: 'all'
        }
      ],
    },
  },
  {
    files: [
      '**/*.ts',
    ],
    languageOptions: {
      globals: {
        node: true,
        jest: true,
      },
    },
    plugins: {
      unicorn: eslintPluginUnicorn,
    },
    rules: {
      'unicorn/filename-case': ['error', { case: 'kebabCase' }],
    },
  },
  {
    // ESLint Stylistic: https://eslint.style/
    files: ['**/*.ts'],
    extends: [
      stylistic.configs.customize({ semi: true }),
    ],
    rules: {
      '@stylistic/array-bracket-spacing': 'error',
      '@stylistic/arrow-parens': ['error', 'as-needed'],
      '@stylistic/arrow-spacing': 'error',
      '@stylistic/brace-style': ['error', '1tbs'],
      '@stylistic/comma-dangle': [
        'error',
        {
          arrays: 'always-multiline',
          objects: 'always-multiline',
          imports: 'always-multiline',
          exports: 'always-multiline',
          functions: 'never',
          importAttributes: 'always-multiline',
          dynamicImports: 'always-multiline',
          enums: 'always-multiline',
        }
      ],
      '@stylistic/comma-spacing': 'error',
      '@stylistic/eol-last': [
        'error',
        'always'
      ],
      '@stylistic/indent': [
        'error', 4,
        {
          SwitchCase: 1,
          ignoredNodes: [
            'TSTypeParameterInstantiation',
            'TSUnionType',
            'MethodDefinition > FunctionExpression Decorator',
          ],
          FunctionDeclaration: {
            parameters: 'first',
          },
          FunctionExpression: {
            parameters: 'first',
          },
        }
      ],
      '@stylistic/indent-binary-ops': 'off',
      '@stylistic/key-spacing': 'error',
      '@stylistic/keyword-spacing': 'error',
      '@stylistic/lines-between-class-members': 'error',
      '@stylistic/max-len': [
        'error',
        {
          code: 160
        }
      ],
      '@stylistic/member-delimiter-style': 'error',
      '@stylistic/multiline-ternary': 'off',
      '@stylistic/no-confusing-arrow': 'error',
      '@stylistic/no-floating-decimal': 'error',
      '@stylistic/no-mixed-operators': 'off',
      '@stylistic/no-multi-spaces': ['error', { ignoreEOLComments: true }],
      '@stylistic/no-multiple-empty-lines': ['error', { max: 1 }],
      '@stylistic/no-tabs': 'error',
      '@stylistic/no-trailing-spaces': 'error',
      '@stylistic/object-curly-spacing': [
        'error',
        'always'
      ],
      '@stylistic/operator-linebreak': 'error',
      '@stylistic/padded-blocks': ['error', 'never'],
      '@stylistic/quote-props': [
        'error',
        'as-needed'
      ],
      '@stylistic/quotes': [
        'error',
        'single',
        {
          avoidEscape: true,
          allowTemplateLiterals: true
        }
      ],
      '@stylistic/semi': ['error', 'always'],
      '@stylistic/space-before-blocks': 'error',
      '@stylistic/space-in-parens': 'error',
      '@stylistic/space-infix-ops': 'error',
      '@stylistic/spaced-comment': 'off',
      '@stylistic/type-annotation-spacing': 'error',
    }
  },
  {
    // Import order
    files: ['**/*.ts'],
    extends: [
      eslintPluginImport.flatConfigs.recommended
    ],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
    },
    rules: {
      'import/named': 'off',
      'import/no-unresolved': 'off',
      'import/namespace': 'off',
      'import/order': [
        'error',
        {
          'newlines-between': 'always',
          groups: [['builtin', 'external'], 'internal', 'parent', ['sibling', 'index'], 'unknown'],
          pathGroups: [
            {
              pattern: '@nestjs/**',
              group: 'external',
              position: 'after',
            },
          ],
          pathGroupsExcludedImportTypes: ['internal'],
        },
      ],
      'import/no-restricted-paths': [
        'error',
        {
          zones: [
            // [DDD] Application layer
            {
              target: './src/app',
              from: './src',
              except: ['./app', './domain', './sharable', './infrastructure', './environments', './test-helpers'],
            },
            {
              target: './src/app/customs',
              from: './src',
              except: ['./app/customs', './domain', './app/core', './infrastructure', './environments', './test-helpers'],
            },

            // [DDD] Domain layer
            {
              target: './src/domain',
              from: './src',
              except: ['./domain', './sharable', './test-helpers'],
            },

            // [DDD] Infrastructure layer
            {
              target: './src/infrastructure',
              from: './src',
              except: ['./domain', './infrastructure', './sharable', './environments', './test-helpers'],
            },

            // Environment setup
            {
              target: './src/environments',
              from: './src',
              except: ['./infrastructure', './environments', './sharable'],
            },

            // Sharable API contracts
            {
              target: './src/sharable',
              from: './src',
              except: ['./sharable', './test-helpers'],
            },

            // DB migrations
            {
              target: './src/migration',
              from: './src',
              except: ['./migration', './test-helpers'],
            },
          ]
        }
      ]
    },
    settings: {
      'import/parsers': {
        '@typescript-eslint/parser': ['.ts'],
      },
      'import/resolver': {
        typescript: {
          alwaysTryTypes: true,
        },
      },
    }
  },
);
