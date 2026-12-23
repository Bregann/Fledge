export const readUpload = async (uri: string): Promise<Blob> => (await fetch(uri)).blob()
