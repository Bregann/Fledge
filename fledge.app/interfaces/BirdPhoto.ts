/** A photo that comes with the app, and the credit its licence asks for */
export interface BirdPhotoDetails {
  /** The bird's name */
  bird: string
  source: number
  by: string
  licence: 'CC BY 4.0' | 'CC0'
  /** The photo's own page */
  url: string
}
