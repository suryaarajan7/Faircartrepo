import { GoogleGenAI, Type } from "@google/genai";
import { Product, ProductCategory } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });
const translationCache = new Map<string, string>();

const langCodeToName: Record<string, string> = {
  en: 'English',
  ta: 'Tamil',
  kn: 'Kannada',
  hi: 'Hindi',
};

export async function translateText(text: string, targetLang: string): Promise<string> {
  if (!text || targetLang === 'en') {
    return text;
  }
  const cacheKey = `${targetLang}:${text}`;
  if (translationCache.has(cacheKey)) {
    return translationCache.get(cacheKey)!;
  }

  const targetLangName = langCodeToName[targetLang] || 'English';
  const prompt = `Translate the following e-commerce text to ${targetLangName}. Respond with only the translated text, nothing else.\n\nTEXT: "${text}"`;

  try {
    const response = await ai.models.generateContent({ model: "gemini-flash-latest", contents: prompt });
    // Clean up quotes and extra characters that the model might add
    const translatedText = response.text.trim().replace(/^"|"$/g, '');
    translationCache.set(cacheKey, translatedText);
    return translatedText;
  } catch (error) {
    console.error(`Translation failed for text: "${text}"`, error);
    return text; // Fallback to original text on error
  }
}

export async function translateTexts(texts: string[], targetLang: string): Promise<string[]> {
  if (targetLang === 'en' || texts.length === 0) {
    return texts;
  }

  const textsToTranslate: string[] = [];
  const results: Promise<string>[] = texts.map(text => {
    const cacheKey = `${targetLang}:${text}`;
    if (translationCache.has(cacheKey)) {
      return Promise.resolve(translationCache.get(cacheKey)!);
    }
    textsToTranslate.push(text);
    return null;
  }).filter(p => p !== null) as Promise<string>[];

  if (textsToTranslate.length === 0) {
    return Promise.all(results);
  }

  const targetLangName = langCodeToName[targetLang] || 'English';
  const prompt = `Translate each string in the following JSON array to ${targetLangName}.
  Return a JSON array of the translated strings in the exact same order.
  Do not add any extra text or explanations. Your response should be only the JSON array.
  
  Original Array:
  ${JSON.stringify(textsToTranslate)}
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-flash-latest",
      contents: prompt,
      config: { responseMimeType: 'application/json' }
    });
    
    const translatedArray = JSON.parse(response.text.trim());
    if (Array.isArray(translatedArray) && translatedArray.length === textsToTranslate.length) {
      textsToTranslate.forEach((originalText, index) => {
        const cacheKey = `${targetLang}:${originalText}`;
        translationCache.set(cacheKey, translatedArray[index]);
      });
    } else {
      throw new Error("Mismatched translation response");
    }
  } catch (error) {
    console.error(`Batch translation failed`, error);
  }

  return texts.map(text => translationCache.get(`${targetLang}:${text}`) || text);
}

export async function translateProduct(product: Product, targetLang: string): Promise<Product> {
  if (targetLang === 'en' || !product) {
    return product;
  }
  
  const cacheKey = `${targetLang}:${product.id}`;
  if (translationCache.has(cacheKey)) {
      try {
        return JSON.parse(translationCache.get(cacheKey)!);
      } catch {
        translationCache.delete(cacheKey);
      }
  }

  const targetLangName = langCodeToName[targetLang] || 'English';
  
  const specObject: { [key: string]: string } = product.specifications.reduce((obj, item) => {
    obj[item.key] = item.value;
    return obj;
  }, {} as { [key: string]: string });

  const prompt = `Translate the following JSON object's string values to ${targetLangName}.
- Keep the JSON structure and keys exactly the same. The keys in the "specifications" object MUST NOT be translated.
- Only translate the string values.
- Do not add any extra explanations or text outside of the JSON object.
- If a value is a generic category like 'apparel' or 'electronics', provide a direct and accurate translation for that category name.

Original JSON:
${JSON.stringify({
    name: product.name,
    description: product.description,
    category: product.category,
    subcategory: product.subcategory,
    specifications: specObject
  }, null, 2)}
`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-flash-latest",
      contents: prompt,
      config: { responseMimeType: 'application/json' }
    });

    const translatedData = JSON.parse(response.text.trim());
    
    const translatedSpecifications = Object.entries(translatedData.specifications || specObject).map(([key, value]) => ({
        key: key, // Keys are not translated
        value: value as string
    }));

    const translatedProduct: Product = {
      ...product,
      name: translatedData.name || product.name,
      description: translatedData.description || product.description,
      category: (translatedData.category || product.category) as ProductCategory,
      subcategory: translatedData.subcategory || product.subcategory,
      specifications: translatedSpecifications,
    };
    
    translationCache.set(cacheKey, JSON.stringify(translatedProduct));
    return translatedProduct;

  } catch (error) {
    console.error(`Translation failed for product: "${product.name}"`, error);
    return product; // Fallback to original product on error
  }
}