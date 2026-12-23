export interface ReserveBirdDto {
  code: string
  name: string
  tip: string
  /** One of the birds that count towards completing the reserve's collection */
  isRegular: boolean
  /** January first, each a percentage of that month's most reported bird */
  monthlyFrequency: number[]
}
