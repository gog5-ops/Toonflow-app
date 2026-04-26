/**
 * Claude via clewdr (Code 通路) 供应商适配
 * @version 1.0
 *
 * 通过自部署 clewdr 调用 Claude.ai 订阅，走 Anthropic 原生 messages 端点，
 * 支持 tool_use / thinking / prompt cache。仅文本，不支持图像/视频/TTS。
 *
 * 详见 opshub#85 / wiki/plan/2026-04-25-clewdr-toonflow-design.md
 */

// ============================================================
// 类型定义
// ============================================================
type VideoMode =
  | "singleImage"
  | "startEndRequired"
  | "endFrameOptional"
  | "startFrameOptional"
  | "text"
  | (`videoReference:${number}` | `imageReference:${number}` | `audioReference:${number}`)[];
interface TextModel {
  name: string;
  modelName: string;
  type: "text";
  think: boolean;
}
interface ImageModel {
  name: string;
  modelName: string;
  type: "image";
  mode: ("text" | "singleImage" | "multiReference")[];
  associationSkills?: string;
}
interface VideoModel {
  name: string;
  modelName: string;
  type: "video";
  mode: VideoMode[];
  associationSkills?: string;
  audio: "optional" | false | true;
  durationResolutionMap: { duration: number[]; resolution: string[] }[];
}
interface TTSModel {
  name: string;
  modelName: string;
  type: "tts";
  voices: { title: string; voice: string }[];
}
interface VendorConfig {
  id: string;
  version: string;
  name: string;
  author: string;
  description?: string;
  icon?: string;
  inputs: { key: string; label: string; type: "text" | "password" | "url"; required: boolean; placeholder?: string }[];
  inputValues: Record<string, string>;
  models: (TextModel | ImageModel | VideoModel | TTSModel)[];
}
interface ImageConfig {
  prompt: string;
  imageBase64: string[];
  size: "1K" | "2K" | "4K";
  aspectRatio: `${number}:${number}`;
}
interface VideoConfig {
  duration: number;
  resolution: string;
  aspectRatio: "16:9" | "9:16";
  prompt: string;
  imageBase64?: string[];
  audio?: boolean;
  mode: VideoMode[];
}
interface TTSConfig {
  text: string;
  voice: string;
  speechRate: number;
  pitchRate: number;
  volume: number;
}
interface PollResult {
  completed: boolean;
  data?: string;
  error?: string;
}

// ============================================================
// 全局声明（沙盒注入，不要改）
// ============================================================
declare const axios: any;
declare const logger: (msg: string) => void;
declare const jsonwebtoken: any;
declare const zipImage: (base64: string, size: number) => Promise<string>;
declare const zipImageResolution: (base64: string, w: number, h: number) => Promise<string>;
declare const mergeImages: (base64Arr: string[], maxSize?: string) => Promise<string>;
declare const urlToBase64: (url: string) => Promise<string>;
declare const pollTask: (fn: () => Promise<PollResult>, interval?: number, timeout?: number) => Promise<PollResult>;
declare const createOpenAI: any;
declare const createDeepSeek: any;
declare const createZhipu: any;
declare const createQwen: any;
declare const createAnthropic: any;
declare const createOpenAICompatible: any;
declare const createXai: any;
declare const createMinimax: any;
declare const createGoogleGenerativeAI: any;
declare const exports: {
  vendor: VendorConfig;
  textRequest: (m: TextModel, t: boolean, tl: 0 | 1 | 2 | 3) => any;
  imageRequest: (c: ImageConfig, m: ImageModel) => Promise<string>;
  videoRequest: (c: VideoConfig, m: VideoModel) => Promise<string>;
  ttsRequest: (c: TTSConfig, m: TTSModel) => Promise<string>;
  checkForUpdates?: () => Promise<{ hasUpdate: boolean; latestVersion: string; notice: string }>;
  updateVendor?: () => Promise<string>;
};

// ============================================================
// 供应商配置
// ============================================================
const vendor: VendorConfig = {
  id: "claude-clewdr",
  version: "1.0",
  author: "gog5-ops",
  name: "Claude (clewdr Code 通路)",
  description:
    "通过自部署 clewdr 调用 Claude.ai 订阅，走 Anthropic 原生协议，支持 tool_use / thinking / prompt cache。仅文本，不支持图像/视频/TTS。",
  icon: "",
  inputs: [
    { key: "apiKey", label: "clewdr API 密码", type: "password", required: true },
    { key: "baseUrl", label: "baseURL（含 /v1）", type: "url", required: true, placeholder: "http://clewdr:8484/code/v1" },
  ],
  inputValues: {
    apiKey: "",
    baseUrl: "http://clewdr:8484/code/v1",
  },
  models: [
    { name: "Claude Sonnet 4.5", modelName: "claude-sonnet-4-5-20250929", type: "text", think: false },
    { name: "Claude Opus 4.5", modelName: "claude-opus-4-5-20251101", type: "text", think: false },
    { name: "Claude Haiku 4.5", modelName: "claude-haiku-4-5-20251001", type: "text", think: false },
    { name: "Claude Sonnet 4.5 Thinking", modelName: "claude-sonnet-4-5-20250929", type: "text", think: true },
  ],
};

// ============================================================
// 适配器函数
// ============================================================
const textRequest = (model: TextModel, think: boolean, thinkLevel: 0 | 1 | 2 | 3) => {
  if (!vendor.inputValues.apiKey) throw new Error("缺少 clewdr 密码");
  const apiKey = vendor.inputValues.apiKey.replace(/^Bearer\s+/i, "");
  return createAnthropic({
    baseURL: vendor.inputValues.baseUrl,
    apiKey,
  }).chat(model.modelName);
};

const imageRequest = async (_config: ImageConfig, _model: ImageModel): Promise<string> => "";
const videoRequest = async (_config: VideoConfig, _model: VideoModel): Promise<string> => "";
const ttsRequest = async (_config: TTSConfig, _model: TTSModel): Promise<string> => "";

const checkForUpdates = async () => ({ hasUpdate: false, latestVersion: "1.0", notice: "" });
const updateVendor = async () => "";

// ============================================================
// 导出
// ============================================================
exports.vendor = vendor;
exports.textRequest = textRequest;
exports.imageRequest = imageRequest;
exports.videoRequest = videoRequest;
exports.ttsRequest = ttsRequest;
exports.checkForUpdates = checkForUpdates;
exports.updateVendor = updateVendor;
export {};
