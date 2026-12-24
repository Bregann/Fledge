// Metro turns an imported picture into an asset id
declare module '*.png' {
  const source: number
  export default source
}

declare module '*.webp' {
  const source: number
  export default source
}
