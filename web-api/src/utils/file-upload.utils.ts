import { extname } from 'path';

export const generateRandomFileName = (originalName: string): string => {
  const fileExtension = extname(originalName);
  console.log('fileextension:',fileExtension);
  const randomName = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
  return `${randomName}${fileExtension}`;
};