function pick<T, K extends keyof T>(obj: T, keys: K[]): Pick<T, K> {
  return keys.reduce((acc, key) => {
    acc[key] = obj[key];
    return acc;
  }, {} as Pick<T, K>);
}
function extractJwtFromAuthHeader(authorizationHeader?: string): string | null {
  if (!authorizationHeader) {
    return null;
  }

  const [type, token] = authorizationHeader.split(' ');

  if (type !== 'Bearer') {
    return null;
  }

  if (!token) {
    return null;
  }

  return token;
}
function generateRandomFileName(extension: string): string {
  const timestamp = Date.now(); // Current timestamp
  const randomNum = Math.floor(Math.random() * 1e6); // Random number between 0 and 999999
  return `file_${timestamp}_${randomNum}.${extension}`;
}
function replacePlaceholders(
  template: string,
  values: { [key: string]: string }
): string {
  return template.replace(/\{(\w+)\}/g, (_, key) => values[key] || `{${key}}`);
}

function convertDateFormat(
  dateInput: string | Date,
  flag: number | string
): string {
  const date = new Date(dateInput);

  const year = date.getFullYear().toString().padStart(4, '0');
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const seconds = date.getSeconds().toString().padStart(2, '0');

  switch (flag) {
    case 1:
      return `${year}-${month}-${day} 23:59:59`;

    case 'Excel Export':
      return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;

    case 2:
      return `${day}-${month}-${year}`;

    default:
      return `${year}-${month}-${day}`;
  }
}

export {
  pick,
  extractJwtFromAuthHeader,
  generateRandomFileName,
  replacePlaceholders,
  convertDateFormat,
};
