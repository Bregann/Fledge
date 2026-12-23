import { existsSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

// Every component is in Storybook, and so is tested: each story renders in Chromium with accessibility checks
const componentsFolder = import.meta.dirname

const componentFiles = (folder: string): string[] => readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
  const fullPath = path.join(folder, entry.name)

  if (entry.isDirectory()) {
    return componentFiles(fullPath)
  }

  // Stories run in a browser, so a component with a version for each platform is tested as its web one
  return entry.name.endsWith('.tsx') && !/\.(stories|native)\.tsx$/.test(entry.name) ? [fullPath] : []
})

describe('stories', () => {
  it('cover every component', () => {
    const missing = componentFiles(componentsFolder)
      .filter((file) => !existsSync(file.replace(/(\.web)?\.tsx$/, '.stories.tsx')))
      .map((file) => path.relative(componentsFolder, file))
      .sort()

    expect(missing, `Components with no <Component>.stories.tsx beside them:\n${missing.join('\n')}`).toEqual([])
  })
})
