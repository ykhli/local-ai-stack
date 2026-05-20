// Mock external dependencies before importing the module under test
jest.mock("@xenova/transformers", () => ({
  pipeline: jest.fn(),
}));

// Mock global fetch before importing
global.fetch = jest.fn();

describe("util functions", () => {
  // Variables to hold the imported functions
  let vectorSearch: any, generateEmbeddingSupabase: any, generateEmbedding: any;

  const ORIGINAL_ENV = process.env;

  beforeEach(() => {
    // Reset modules and environment
    jest.resetModules();
    process.env = { ...ORIGINAL_ENV };
    
    // Set required environment variables
    process.env.SUPABASE_EMBEDDING_ENDPOINT = "https://test.supabase.co/embeddings";
    process.env.SUPABASE_PRIVATE_KEY = "test-key";
    
    // Import the functions after mocks are set up
    const utilModule = require("./util");
    vectorSearch = utilModule.vectorSearch;
    generateEmbeddingSupabase = utilModule.generateEmbeddingSupabase;
    generateEmbedding = utilModule.generateEmbedding;
  });

  afterEach(() => {
    process.env = ORIGINAL_ENV;
    jest.clearAllMocks();
  });

  describe("generateEmbedding", () => {
    it("should generate an embedding using Transformers.js pipeline", async () => {
      const { pipeline } = require("@xenova/transformers");
      const content = "test content";
      const mockFloatArray = new Float32Array([0.1, 0.2, 0.3]);
      const mockPipelineFunction = jest.fn().mockResolvedValue({
        data: mockFloatArray,
      });

      (pipeline as jest.Mock).mockResolvedValue(mockPipelineFunction);

      const result = await generateEmbedding(content);

      expect(pipeline).toHaveBeenCalledWith(
        "feature-extraction",
        "Xenova/all-MiniLM-L6-v2"
      );
      expect(mockPipelineFunction).toHaveBeenCalledWith(content, {
        pooling: "mean",
        normalize: true,
      });
      // Use toBeCloseTo for floating point comparison
      expect(result).toHaveLength(3);
      expect(result[0]).toBeCloseTo(0.1, 5);
      expect(result[1]).toBeCloseTo(0.2, 5);
      expect(result[2]).toBeCloseTo(0.3, 5);
    });

    it("should convert Float32Array to regular array", async () => {
      const { pipeline } = require("@xenova/transformers");
      const content = "test content";
      const mockFloatArray = new Float32Array([0.5, 0.6, 0.7, 0.8]);
      const mockPipelineFunction = jest.fn().mockResolvedValue({
        data: mockFloatArray,
      });

      (pipeline as jest.Mock).mockResolvedValue(mockPipelineFunction);

      const result = await generateEmbedding(content);

      expect(Array.isArray(result)).toBe(true);
      expect(result).toHaveLength(4);
      expect(result[0]).toBeCloseTo(0.5, 5);
      expect(result[1]).toBeCloseTo(0.6, 5);
      expect(result[2]).toBeCloseTo(0.7, 5);
      expect(result[3]).toBeCloseTo(0.8, 5);
    });
  });

  describe("generateEmbeddingSupabase", () => {
    it("should fetch embedding from Supabase endpoint", async () => {
      const content = "test content";
      const mockResponse = { embedding: [0.1, 0.2, 0.3] };

      (global.fetch as jest.Mock)
        .mockResolvedValue({
          json: jest.fn().mockResolvedValue(mockResponse),
        } as any);

      const result = await generateEmbeddingSupabase(content);

      // Check the call arguments
      const callArgs = (fetch as jest.Mock).mock.calls[0];
      expect(callArgs[0]).toBe("https://test.supabase.co/embeddings");
      expect(callArgs[1].method).toBe("POST");
      expect(callArgs[1].body).toBe(JSON.stringify({ input: content }));

      // The original code creates a Headers object, so check via the Headers API
      const headers = callArgs[1].headers;
      // Check if headers is a Headers object or a plain object
      if (headers instanceof Headers) {
        expect(headers.get("Authorization")).toBe("Bearer test-key");
        expect(headers.get("Content-Type")).toBe("application/json");
      } else {
        expect(headers.Authorization).toBe("Bearer test-key");
        expect(headers["Content-Type"]).toBe("application/json");
      }

      expect(result).toEqual(mockResponse.embedding);
    });

    it("should handle missing environment variables gracefully", async () => {
      // Temporarily remove environment variables for this test
      delete process.env.SUPABASE_EMBEDDING_ENDPOINT;
      delete process.env.SUPABASE_PRIVATE_KEY;

      const content = "test content";
      const mockResponse = { embedding: [0.1, 0.2, 0.3] };

      (global.fetch as jest.Mock)
        .mockResolvedValue({
          json: jest.fn().mockResolvedValue(mockResponse),
        } as any);

      await expect(generateEmbeddingSupabase(content)).resolves.toEqual([0.1, 0.2, 0.3]);
    });
  });

  describe("vectorSearch", () => {
    let mockClient: any;

    beforeEach(() => {
      mockClient = {
        rpc: jest.fn(),
      };
    });

    it("should call generateEmbedding and client.rpc with correct parameters", async () => {
      const { pipeline } = require("@xenova/transformers");
      const mockEmbedding = [0.1, 0.2, 0.3];
      const mockData = [{ id: 1, content: "test" }];
      const contentToSearch = "test content";

      // Mock the pipeline function to return our mock embedding
      const mockFloatArray = new Float32Array(mockEmbedding);
      const mockPipelineFunction = jest.fn().mockResolvedValue({
        data: mockFloatArray,
      });

      (pipeline as jest.Mock).mockResolvedValue(mockPipelineFunction);
      (mockClient.rpc as jest.Mock).mockResolvedValue({ data: mockData, error: null });

      const result = await vectorSearch(mockClient, contentToSearch);

      // Check that the pipeline was called correctly
      expect(pipeline).toHaveBeenCalledWith(
        "feature-extraction",
        "Xenova/all-MiniLM-L6-v2"
      );
      expect(mockPipelineFunction).toHaveBeenCalledWith(contentToSearch, {
        pooling: "mean",
        normalize: true,
      });
      
      // Check that rpc was called correctly - verify all aspects of the call
      expect(mockClient.rpc).toHaveBeenCalledWith("match_documents", expect.objectContaining({
        match_count: 3,
      }));

      // Check the query_embedding separately to handle floating point precision
      const rpcCall = (mockClient.rpc as jest.Mock).mock.calls[0];
      const queryEmbedding = rpcCall[1].query_embedding;

      expect(queryEmbedding).toHaveLength(3);
      expect(queryEmbedding[0]).toBeCloseTo(0.1, 5);
      expect(queryEmbedding[1]).toBeCloseTo(0.2, 5);
      expect(queryEmbedding[2]).toBeCloseTo(0.3, 5);
      expect(result).toEqual(mockData);
    });

    it("should return empty string when result data is null", async () => {
      const { pipeline } = require("@xenova/transformers");
      const mockEmbedding = [0.1, 0.2, 0.3];
      const contentToSearch = "test content";

      const mockFloatArray = new Float32Array(mockEmbedding);
      const mockPipelineFunction = jest.fn().mockResolvedValue({
        data: mockFloatArray,
      });

      (pipeline as jest.Mock).mockResolvedValue(mockPipelineFunction);
      (mockClient.rpc as jest.Mock).mockResolvedValue({ data: null, error: null });

      const result = await vectorSearch(mockClient, contentToSearch);

      expect(result).toEqual("");
    });

    it("should log error when rpc returns error", async () => {
      const { pipeline } = require("@xenova/transformers");
      const mockEmbedding = [0.1, 0.2, 0.3];
      const contentToSearch = "test content";
      const mockError = { message: "Test error" };

      console.error = jest.fn();

      const mockFloatArray = new Float32Array(mockEmbedding);
      const mockPipelineFunction = jest.fn().mockResolvedValue({
        data: mockFloatArray,
      });

      (pipeline as jest.Mock).mockResolvedValue(mockPipelineFunction);
      (mockClient.rpc as jest.Mock).mockResolvedValue({ data: null, error: mockError });

      await vectorSearch(mockClient, contentToSearch);

      expect(console.error).toHaveBeenCalledWith("ERROR: ", mockError);
    });
  });
});