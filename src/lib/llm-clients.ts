import { Ollama } from "langchain/llms/ollama";
import { ChatOpenAI } from "langchain/chat_models/openai";

/**
 * Initializes and returns an Ollama LLM client.
 * Uses environment variables for configuration, falling back to defaults.
 */
export const getOllamaClient = () => {
  return new Ollama({
    baseUrl: process.env.OLLAMA_BASE_URL || "http://localhost:11434",
    model: process.env.OLLAMA_MODEL || "llama2",
  });
};

/**
 * Initializes and returns an OpenAI Chat LLM client.
 * Optionally configures it to proxy requests through Barewire for agentic capabilities.
 * Uses environment variables for configuration and Barewire integration.
 */
export const getOpenAIClient = (modelName: string = "gpt-3.5-turbo") => {
  if (!process.env.OPENAI_API_KEY) {
    // console.warn("OPENAI_API_KEY is not set. OpenAI client will not be available.");
    return null;
  }

  const barewireBaseUrl = process.env.BAREWIRE_BASE_URL;
  const barewireApiKey = process.env.BAREWIRE_API_KEY;

  const config: ConstructorParameters<typeof ChatOpenAI>[0] = {
    openAIApiKey: process.env.OPENAI_API_KEY,
    modelName: process.env.OPENAI_MODEL || modelName,
    temperature: 0,
    // Ensure that Langchain's internal fetch uses a custom agent/proxy if needed
    // For ChatOpenAI, `configuration` object is used to pass base URL and headers
  };

  if (barewireBaseUrl && barewireApiKey) {
    console.log("Barewire configured for OpenAI client.");
    config.configuration = {
      basePath: barewireBaseUrl,
      defaultHeaders: {
        "Barewire-API-Key": barewireApiKey,
      },
    };
  }

  return new ChatOpenAI(config);
};
