/**
 * utils/apiResponse.js
 * Standardised JSON response helpers
 */

/**
 * Send a success response
 * @param {Response} res
 * @param {number} statusCode
 * @param {string} message
 * @param {*} data
 * @param {object} meta – pagination, counts, etc.
 */
const sendSuccess = (res, statusCode = 200, message = 'Success', data = null, meta = {}) => {
  const response = { success: true, message };
  if (data !== null) response.data = data;
  if (Object.keys(meta).length) response.meta = meta;
  return res.status(statusCode).json(response);
};

/**
 * Send an error response
 */
const sendError = (res, statusCode = 500, message = 'Internal Server Error', errors = null) => {
  const response = { success: false, message };
  if (errors) response.errors = errors;
  return res.status(statusCode).json(response);
};

module.exports = { sendSuccess, sendError };
