export const spaceValidator = (_: any, value: any) => {
  // Empty / optional values are valid - only reject actual spaces.
  if (value === undefined || value === null || value === '') {
    return Promise.resolve();
  }
  return String(value).includes(' ')
    ? Promise.reject(new Error('No spaces allowed'))
    : Promise.resolve();
};
