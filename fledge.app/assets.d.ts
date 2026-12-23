// Metro turns an imported photo into an asset id
declare module '*.jpg' {
  const source: number
  export default source
}
