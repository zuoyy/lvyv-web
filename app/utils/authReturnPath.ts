export const authReturnPath = (value: unknown) => typeof value === 'string'
  && value.startsWith('/') && !value.startsWith('//') && !/[\\\u0000-\u0020\u007f]/.test(value) ? value : undefined
