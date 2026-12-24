import { existsSync, readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

// The list of birds lives with the API, and their photos live here
const speciesFile = path.join(import.meta.dirname, '../../Fledge.Domain/Data/Starter/species.json')
const photosFolder = path.join(import.meta.dirname, '../assets/birds')
const photosModule = readFileSync(path.join(import.meta.dirname, 'birdPhotos.ts'), 'utf8')

const codes = (JSON.parse(readFileSync(speciesFile, 'utf8')) as { code: string }[]).map((species) => species.code).sort()
const listed = [...photosModule.matchAll(/^ {2}'?([a-z-]+)'?: \{ bird: '.+', source: \w+, by: '.+', licence: '(?:CC BY 4\.0|CC0)', url: 'https:\/\/www\.inaturalist\.org\/photos\/\d+' \},$/gm)].map((match) => match[1])

describe('bird photos', () => {
  it('are there for every bird, with a credit', () => {
    expect(listed.sort()).toEqual(codes)
    expect(codes.filter((code) => !existsSync(path.join(photosFolder, `${code}.webp`)))).toEqual([])
  })

  it('are all used', () => {
    expect(readdirSync(photosFolder).map((file) => file.replace('.webp', '')).sort()).toEqual(codes)
  })
})
