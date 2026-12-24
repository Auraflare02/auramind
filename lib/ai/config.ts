import { GoogleGenAI } from "@google/genai";

export const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";

const KNOWN_GEMINI_MODELS = [
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
  "gemini-2.0-flash",
  "gemini-2.5-pro",
  "gemini-3-flash",
  "gemini-3.5-flash",
  "gemini-3.5-flash-lite",
  "gemini-3.8-flash",
];

const RETIRED_OR_UNAVAILABLE_DEFAULTS = /^gemini-(1\.0|1\.5)\b/i;
const VALID_GEMINI_ID_RE = /^gemini-[a-z0-9.-]+$/i;
const MODEL_CACHE_TTL_MS = 60 * 60 * 1000;

let lastWorkingModel: { id: string; expiresAt: number } | null = null;
let discoveredModelsCache: { models: string[]; expiresAt: number } | null = null;
const unavailableModels = new Map<string, number>();

export function isGeminiConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY;
  return Boolean(key && key !== "[SENSITIVE]" && key.length > 10);
}

export function isGeminiModelUnavailable(model: string): boolean {
  const exp = unavailableModels.get(model);
  if (!exp) return false;
  if (Date.now() > exp) {
    unavailableModels.delete(model);
    return false;
  }
  return true;
}

export function markGeminiModelWorking(model: string): void {
  if (!model) return;
  unavailableModels.delete(model);
  lastWorkingModel = { id: model, expiresAt: Date.now() + MODEL_CACHE_TTL_MS };
}

export function markGeminiModelUnavailable(model: string): void {
  if (!model) return;
  unavailableModels.set(model, Date.now() + MODEL_CACHE_TTL_MS);
  if (lastWorkingModel?.id === model) {
    lastWorkingModel = null;
  }
}

export function resolveModelName(overrideEnvModel?: string): string {
  if (lastWorkingModel && Date.now() < lastWorkingModel.expiresAt && !isGeminiModelUnavailable(lastWorkingModel.id)) {
    return lastWorkingModel.id;
  }

  const rawEnv = (overrideEnvModel ?? process.env.GEMINI_MODEL)?.trim()?.replace(/^["']|["']$/g, "");
  if (
    rawEnv &&
    VALID_GEMINI_ID_RE.test(rawEnv) &&
    !RETIRED_OR_UNAVAILABLE_DEFAULTS.test(rawEnv) &&
    !isGeminiModelUnavailable(rawEnv)
  ) {
    return rawEnv;
  }

  const firstActive = KNOWN_GEMINI_MODELS.find((m) => !isGeminiModelUnavailable(m));
  return firstActive || DEFAULT_GEMINI_MODEL;
}

export function getCandidateModels(extraModels: string[] = []): string[] {
  const primary = resolveModelName();
  const cachedLive =
    discoveredModelsCache && Date.now() < discoveredModelsCache.expiresAt ? discoveredModelsCache.models : [];

  const combined = [primary, ...cachedLive, ...KNOWN_GEMINI_MODELS, ...extraModels];
  const seen = new Set<string>();
  const result: string[] = [];

  for (const model of combined) {
    const clean = model?.trim();
    if (!clean || seen.has(clean) || isGeminiModelUnavailable(clean)) continue;
    seen.add(clean);
    result.push(clean);
  }

  // Always guarantee at least the curated active list if everything was temporarily marked
  return result.length > 0 ? result : [...KNOWN_GEMINI_MODELS];
}

export async function discoverLiveGeminiModels(apiKey: string): Promise<string[]> {
  if (discoveredModelsCache && Date.now() < discoveredModelsCache.expiresAt) {
    return discoveredModelsCache.models;
  }

  const ac = new AbortController();
  const timeout = setTimeout(() => ac.abort(), 8000);

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}&pageSize=100`;
    const res = await fetch(url, {
      method: "GET",
      signal: ac.signal,
      headers: { "x-goog-api-key": apiKey },
    });

    if (!res.ok) {
      console.warn(`[gemini] ListModels HTTP ${res.status}`);
      return [];
    }

    const data = await res.json();
    const rawList = Array.isArray(data?.models) ? data.models : [];

    const candidates: string[] = rawList
      .filter((m: any) => {
        const methods: string[] = Array.isArray(m?.supportedGenerationMethods) ? m.supportedGenerationMethods : [];
        return methods.includes("generateContent");
      })
      .map((m: any) => String(m?.name || "").replace(/^models\//, "").trim())
      .filter((id: string) => {
        if (!id || !VALID_GEMINI_ID_RE.test(id)) return false;
        return !/(embedding|imagen|veo|aqa|tts|native-audio|image|robotics|computer-use|learnlm|nano|gemma)/i.test(id);
      });

    // Prioritize newer Gemini flash models over heavier/legacy variants
    const scoreModel = (id: string): number => {
      let score = 0;
      if (id.includes("3.8")) score += 50;
      else if (id.includes("3.5")) score += 45;
      else if (id.includes("3.1") || id.includes("3-")) score += 40;
      else if (id.includes("4.")) score += 55;
      else if (id.includes("2.5")) score += 10;

      if (id.includes("flash-lite")) score += 15;
      else if (id.includes("flash")) score += 20;
      else if (id.includes("pro")) score += 5;

      if (id.includes("exp") || id.includes("preview")) score -= 3;
      return score;
    };

    const sorted = Array.from(new Set(candidates)).sort((a, b) => scoreModel(b) - scoreModel(a));
    discoveredModelsCache = { models: sorted, expiresAt: Date.now() + MODEL_CACHE_TTL_MS };
    console.log(`[gemini] Discovered ${sorted.length} live generateContent models:`, sorted.slice(0, 8).join(", "));
    return sorted;
  } catch (err) {
    console.warn("[gemini] ListModels discovery error:", String(err).slice(0, 200));
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "[SENSITIVE]") {
    throw new Error("ENV_GEMINI: GEMINI_API_KEY is not configured in server environment.");
  }
  return new GoogleGenAI({ apiKey });
}
