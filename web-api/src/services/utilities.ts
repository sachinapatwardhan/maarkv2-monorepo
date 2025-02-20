  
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
  function replacePlaceholders(template: string, values: { [key: string]: string }): string {
    return template.replace(/\{(\w+)\}/g, (_, key) => values[key] || `{${key}}`);
  }

export {
    pick,
    extractJwtFromAuthHeader,
    generateRandomFileName,
    replacePlaceholders
   
};