'use strict';

/**
 * Find a document by its type from the documents array.
 * @param {Array<{type: string, fileName: string, text: string}>} documents
 * @param {string} type
 * @returns {object|null}
 */
function findDoc(documents, type) {
  if (!Array.isArray(documents)) return null;
  return documents.find((doc) => doc && doc.type === type) || null;
}

module.exports = { findDoc };
