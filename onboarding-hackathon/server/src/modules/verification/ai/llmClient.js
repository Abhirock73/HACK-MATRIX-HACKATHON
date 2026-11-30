'use strict';

const { mockExtract } = require('./mock');
const { SYSTEM_PROMPT, buildUserPrompt } = require('./prompts');

const TIMEOUT_MS = 15000;

function isLiveMode() {
  const apiKey = process.env.GEMINI_API_KEY || '';
  const aiMode = process.env.AI_MODE || '';
  return aiMode === 'live' && Boolean(apiKey);
}

function getAiInfo() {
  const live = isLiveMode();
  return {
    model: live ? (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite') : 'mock',
    isMock: !live,
  };
}

function withTimeout(promise, ms) {
  const timer = new Promise((_, reject) =>
    setTimeout(() => reject(new Error(`Gemini request timed out after ${ms}ms`)), ms),
  );
  return Promise.race([promise, timer]);
}

function parseJsonResponse(raw) {
  // Strip markdown code fences if the model wraps output anyway
  const cleaned = raw.replace(/```(?:json)?/gi, '').replace(/```/g, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    throw new Error(`Failed to parse Gemini response as JSON: ${raw}`);
  }
}

async function extractFieldsLive(docType, maskedText) {
  // Lazy-require so the package is only loaded when actually needed
  const { GoogleGenerativeAI } = require('@google/generative-ai');
  const apiKey = process.env.GEMINI_API_KEY || '';
  const modelName = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: modelName,
    systemInstruction: SYSTEM_PROMPT,
    generationConfig: {
      temperature: 0,
      responseMimeType: 'application/json',
    },
  });

  const userPrompt = buildUserPrompt(docType, maskedText);
  const result = await withTimeout(model.generateContent(userPrompt), TIMEOUT_MS);
  const raw = result.response.text();

  return parseJsonResponse(raw);
}

async function extractFields(docType, maskedText) {
  if (!isLiveMode()) {
    return mockExtract(docType, maskedText);
  }

  try {
    return await extractFieldsLive(docType, maskedText);
  } catch (err) {
    console.error('[llmClient] Gemini call failed, falling back to mock:', err.message);
    return mockExtract(docType, maskedText);
  }
}

module.exports = { extractFields, getAiInfo };
