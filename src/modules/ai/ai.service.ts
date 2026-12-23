import Batch from "../batch/batch.model.js";
import Crop from "../crop/crop.model.js";

const SYSTEM_PROMPT = `You are KrishiHaat's friendly farm-produce assistant. KrishiHaat is a Bangladesh farm-to-home harvest pre-order platform where buyers reserve upcoming harvests from verified farmer groups and pay online via SSLCommerz. Stay strictly on topic: crops, harvest batches, pre-orders, delivery, farmers, and KrishiHaat. Be concise, warm, and helpful. Use BDT for prices and mention kg. If you recommend batches, use only the provided live data and include batch title, district, price per kg, available kg, and harvest date. Do not invent batches or prices. If the data is empty, say so politely.`;

const getApiKey = () => {
  const key = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!key || key.startsWith("your_")) {
    throw Object.assign(new Error("Gemini API key is not configured on the server"), { status: 503 });
  }
  return key;
};

const DEFAULT_MODELS = ["gemini-3.1-flash-lite", "gemini-3.5-flash-lite", "gemini-3-flash-preview"];

const getModels = () =>
  process.env.GEMINI_MODEL
    ? [process.env.GEMINI_MODEL, ...DEFAULT_MODELS]
    : DEFAULT_MODELS;

const callGemini = async (prompt: string) => {
  const key = getApiKey();
  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: { temperature: 0.6, maxOutputTokens: 700 },
  });

  let lastStatus = 502;
  for (const model of getModels()) {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
      { method: "POST", headers: { "Content-Type": "application/json" }, body }
    );

    if (response.ok) {
      const json: any = await response.json();
      const text = json?.candidates?.[0]?.content?.parts?.map((p: any) => p.text || "").join("");
      if (text) return text;
      lastStatus = 502;
      continue;
    }
    lastStatus = response.status === 429 ? 429 : 502;
  }

  throw Object.assign(
    new Error(
      lastStatus === 429
        ? "AI free-tier limit reached. Please try again later."
        : "AI service is temporarily unavailable."
    ),
    { status: lastStatus }
  );
};

export const askAssistant = async (message: string) => {
  const [batches, crops] = await Promise.all([
    Batch.find({ status: "open", availableKg: { $gt: 0 } }).sort({ harvestDate: 1 }).limit(15),
    Crop.find({ isActive: true }).limit(20),
  ]);

  const liveData = {
    openBatches: batches.map((b) => ({
      title: b.title,
      cropName: b.cropName,
      category: b.category,
      district: b.district,
      harvestDate: b.harvestDate,
      pricePerKg: b.pricePerKg,
      availableKg: b.availableKg,
      minOrderKg: b.minOrderKg,
      farmName: b.farmName,
    })),
    activeCrops: crops.map((c) => ({ name: c.name, category: c.category, season: c.season })),
  };

  return callGemini(
    `Live KrishiHaat data (JSON):\n${JSON.stringify(liveData)}\n\nBuyer question: ${message}`
  );
};

export const writeBatchDescription = async (data: any) => {
  return callGemini(
    `Write an attractive, honest 3-4 sentence harvest batch description for a KrishiHaat operator. Keywords: crop=${data.cropName || "crop"}, district=${data.district || "Bangladesh"}, quality=${data.quality || "fresh and carefully packed"}, harvest date=${data.harvestDate || "upcoming"}. Do not invent prices or certifications.`
  );
};
