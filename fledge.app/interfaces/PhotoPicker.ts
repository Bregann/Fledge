export interface PhotoPicker {
  /** Whether there's a camera to open. A phone's browser offers one by itself when choosing a photo */
  canTake: boolean
  /** Opens the camera. Null when they change their mind, or won't let Fledge use it */
  take: () => Promise<string | null>
  /** Null when they change their mind */
  choose: () => Promise<string | null>
}
