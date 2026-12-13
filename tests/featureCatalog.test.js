import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  ALL_FEATURES, FEATURE_GROUPS, UTILITY_FEATURES, findFeature, searchFeatures
} from '../src/app/featureCatalog'

const appSource = readFileSync(resolve(process.cwd(), 'src/app/App.tsx'), 'utf8')
const routePaths = new Set(
  [...appSource.matchAll(/<Route\s+path="([^"]+)"/g)]
    .map((match) => match[1])
    .filter((path) => path && path !== '*' && path !== '/')
)

describe('feature catalog', () => {
  it('lists every workspace route exactly once', () => {
    const paths = ALL_FEATURES.map((feature) => feature.to)
    expect(new Set(paths).size).toBe(paths.length)
    for (const feature of ALL_FEATURES) expect(routePaths.has(feature.to), `${feature.label} → ${feature.to} is not an app route`).toBe(true)
  })

  it('does not include the marketing landing route or unknown routes', () => {
    const paths = new Set(ALL_FEATURES.map((feature) => feature.to))
    expect(paths.has('/')).toBe(false)
    expect(paths.has('/home')).toBe(true)
    expect(paths.has('/graphs')).toBe(true)
  })

  it('keeps every group non-empty and every feature searchable', () => {
    expect(FEATURE_GROUPS.length).toBeGreaterThan(0)
    for (const group of FEATURE_GROUPS) {
      expect(group.items.length, `${group.title} is empty`).toBeGreaterThan(0)
      for (const item of group.items) {
        expect(item.label.trim()).not.toBe('')
        expect(item.desc.trim().length, `${item.label} needs a description`).toBeGreaterThan(10)
        expect(item.keywords.length, `${item.label} needs search keywords`).toBeGreaterThan(0)
      }
    }
  })

  it('pins utilities outside the workflow groups', () => {
    const groupPaths = new Set(FEATURE_GROUPS.flatMap((group) => group.items.map((item) => item.to)))
    for (const utility of UTILITY_FEATURES) expect(groupPaths.has(utility.to)).toBe(false)
    expect(UTILITY_FEATURES.map((item) => item.to)).toEqual(['/settings', '/contact'])
  })

  it('finds tools by label, description and keyword', () => {
    expect(findFeature('/graphs')?.label).toBe('Graph Studio')
    expect(findFeature('/missing')).toBeUndefined()
    expect(searchFeatures('bibtex').map((item) => item.to)).toContain('/references')
    expect(searchFeatures('surface').map((item) => item.to)).toContain('/three-d')
    expect(searchFeatures('').length).toBe(ALL_FEATURES.length)
  })
})
