/**
 * Utility function to convert a File object to a Base64 Data URL.
 * @param {File} file - The file object to read.
 * @returns {Promise<string>} - A promise that resolves to the Base64 representation of the file.
 */
export const readFileAsDataURL = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
};
