export interface SoundModelDto {
  version: string
  /** In bytes */
  size: number
  /** Where each bird's score is in the model's answer, by the bird's code */
  birds: Record<string, number>
}
