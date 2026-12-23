// React Native's forms take a file's address and read it as it's sent
export const readUpload = async (uri: string): Promise<Blob> => ({ uri, name: 'photo.jpg', type: 'image/jpeg' }) as unknown as Blob
