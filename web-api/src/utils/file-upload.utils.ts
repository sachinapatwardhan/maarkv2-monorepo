import { extname } from 'path';

export const generateRandomFileName = (originalName: string): string => {
  const fileExtension = extname(originalName);
  const randomName = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
  return `${randomName}${fileExtension}`;
};