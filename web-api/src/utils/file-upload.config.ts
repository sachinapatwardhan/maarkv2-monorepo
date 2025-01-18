import { diskStorage } from 'multer';
import { generateRandomFileName } from './file-upload.utils';

export const multerConfig = {
  storage: diskStorage({
    destination: './MediaUploads/FileUpload', // Set the folder where images will be stored
    filename: (req, file, callback) => {
      const randomName = generateRandomFileName(file.originalname);
      callback(null, randomName);
    },
  }),
};
