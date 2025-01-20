import { diskStorage } from 'multer';
import * as fs from 'fs';
import * as path from 'path';
import { generateRandomFileName } from '../../utils/file-upload.utils';

export const multerConfig = {
  storage: diskStorage({
    destination: (req, file, callback) => {
      const uploadPath = './MediaUploads/FileUpload';
      // Ensure the directory exists
      if (!fs.existsSync(uploadPath)) {
        fs.mkdirSync(uploadPath, { recursive: true }); // Create the folder recursively
      }
      callback(null, uploadPath);
    },
    filename: (req, file, callback) => {
      const randomName = generateRandomFileName(file.originalname);
      callback(null, randomName);
    },
  }),
};
