import fs from 'node:fs'
import path from 'node:path'
import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import tseslint from 'typescript-eslint'
import prettier from 'eslint-config-prettier'

/**
 * Feature-Sliced Design layers, top to bottom. A layer imports only the layers below it.
 * In a sliced layer, a slice imports its own files by relative path and never another
 * slice of the same layer; the layers above reach a slice only through its index.ts.
 * See "Arquitetura" in README.md.
 */
const LAYERS = ['app', 'pages', 'widgets', 'features', 'entities', 'shared']
const SLICED = new Set(['pages', 'widgets', 'features', 'entities'])

function slicesOf(layer) {
  const dir = path.join(import.meta.dirname, 'src', layer)
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
}

function layerPatterns(layer) {
  const index = LAYERS.indexOf(layer)
  const patterns = LAYERS.slice(0, index).map((upper) => ({
    group: [`@/${upper}`, `@/${upper}/**`],
    message: `FSD: ${layer}/ must not import ${upper}/. Imports go down: ${LAYERS.join(' → ')}.`,
  }))
  const slicedBelow = LAYERS.slice(index + 1).filter((lower) => SLICED.has(lower))
  if (slicedBelow.length > 0) {
    patterns.push({
      group: slicedBelow.map((lower) => `@/${lower}/*/**`),
      message:
        'FSD: import a slice through its public API (@/<layer>/<slice>), not its internal files.',
    })
  }
  return patterns
}

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Same-layer rules for one slice: no other slice by alias, and no relative path out of it. */
function slicePatterns(layer, slice) {
  const others = slicesOf(layer).filter((name) => name !== slice)
  const outside = others.map(escapeRegex).join('|')
  const patterns = [
    {
      group: [`@/${layer}`, `@/${layer}/**`],
      message: `FSD: a slice of ${layer}/ must not import another one, and imports its own files by relative path. Compose slices in a layer above.`,
    },
  ]
  if (others.length > 0) {
    patterns.push({
      regex: `^(\\.\\./)+(${outside})(/|$)`,
      message:
        'FSD: a relative import must stay inside its slice. Use the @/ path of the other slice.',
    })
  }
  return patterns
}

/** Every layer: a relative path never reaches another layer's folder; use its @/ path. */
function relativeLayerPattern(layer) {
  const others = LAYERS.filter((name) => name !== layer).join('|')
  return {
    regex: `^(\\.\\./)+(${others})(/|$)`,
    message: 'FSD: import another layer by its @/ path, not a relative one.',
  }
}

function layerConfigs(layer) {
  const restrict = (patterns) => ({ 'no-restricted-imports': ['error', { patterns }] })
  if (!SLICED.has(layer)) {
    return [
      {
        files: [`src/${layer}/**/*.{ts,tsx}`],
        rules: restrict([...layerPatterns(layer), relativeLayerPattern(layer)]),
      },
    ]
  }
  return slicesOf(layer).map((slice) => ({
    files: [`src/${layer}/${slice}/**/*.{ts,tsx}`],
    rules: restrict([
      ...layerPatterns(layer),
      relativeLayerPattern(layer),
      ...slicePatterns(layer, slice),
    ]),
  }))
}

export default tseslint.config(
  { ignores: ['dist', 'coverage', 'src/app/routeTree.gen.ts'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: { globals: globals.browser },
    extends: [reactHooks.configs.flat.recommended],
    rules: {
      '@typescript-eslint/consistent-type-imports': 'error',
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/**/*.test.{ts,tsx}', 'src/test/**'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'JSXText[value=/[A-Za-zÀ-ÿ]/]',
          message:
            'Put this text in src/shared/i18n/locales/ (every language) and show it with t().',
        },
        {
          selector:
            'JSXAttribute[name.name=/^(label|title|description|hint|placeholder|alt|empty|message|confirmLabel|successMessage|aria-label)$/] > Literal[value=/^(?!Jamtastic$|https:).*[A-Za-zÀ-ÿ]/]',
          message:
            'Put this text in src/shared/i18n/locales/ (every language) and show it with t().',
        },
        {
          selector: "CallExpression[callee.object.name='toast'] > Literal[value=/[A-Za-zÀ-ÿ]/]",
          message:
            'Put this text in src/shared/i18n/locales/ (every language) and show it with t().',
        },
      ],
    },
  },
  ...LAYERS.flatMap(layerConfigs),
  prettier,
)
