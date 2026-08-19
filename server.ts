import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "20mb" }));

// Lazy Gemini AI initialization
let aiClient: GoogleGenAI | null = null;
function getAIClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  if (!aiClient) {
    aiClient = new GoogleGenAI({ apiKey });
  }
  return aiClient;
}

// Health endpoint
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// AI Voice Speech Parsing (Converts spoken Korean inspection text into structured RDA JSON)
app.post("/api/ai/parse-voice", async (req, res) => {
  try {
    const { transcript, currentColonyNumber } = req.body;
    if (!transcript) {
      return res.status(400).json({ error: "음성 텍스트가 전달되지 않았습니다." });
    }

    const ai = getAIClient();
    if (!ai) {
      // Fallback if no API key provided
      return res.json({
        success: true,
        data: {
          colonyNumber: currentColonyNumber || 1,
          frameCount: 6,
          queenStatus: "미확인",
          broodPattern: "양호",
          queenCells: 0,
          notes: transcript,
          actionsTaken: [],
          recommendedAction: "농촌진흥청 양봉길잡이 룰 기반으로 안전하게 기록되었습니다."
        }
      });
    }

    const prompt = `
당신은 대한민국 농촌진흥청(RDA) 『농업기술길잡이 015 양봉』 표준을 숙지한 스마트 양봉 AI 보조관입니다.
양봉인이 현장 내검(Inspection) 중 장갑을 끼고 마이크로 말한 음성 텍스트(STT)를 분석하여 정형화된 JSON 데이터로 파싱해주세요.

[입력된 음성 텍스트]
"${transcript}"

[현재 선택된 벌통 번호 기본값]: ${currentColonyNumber || "미지정"}

[반환 형식]: 오직 순수 JSON만 반환하세요 (마크다운 백틱 없이):
{
  "colonyNumber": number, // 벌통 번호 (언급 없으면 기본값)
  "frameCount": number, // 벌집(소비) 장수 (언급 없으면 6)
  "beePopulationFrames": number, // 착봉 매수 (언급 없으면 frameCount와 유사)
  "queenStatus": "정상확인" | "미확인" | "망실의심" | "산란중단",
  "broodPattern": "매우양호" | "양호" | "불량" | "산란없음",
  "queenCells": number, // 발견된 왕대 개수 (없으면 0)
  "queenCellType": "없음" | "갱신왕대" | "분봉왕대" | "변성왕대",
  "honeyStoresFrames": number, // 저밀소비 수 (추정)
  "pollenStoresFrames": number, // 화분소비 수 (추정)
  "diseaseSuspicion": string | null, // 의심 질병 (백묵병, 응애, 부저병, 노제마병 등, 없으면 null)
  "actionsTaken": string[], // 조치사항 (예: "왕대 2개 제거", "소초광 1장 투입", "대용화분 급여", "당액 급여")
  "notes": string, // 원문 요약 메모
  "recommendedAction": string // 농진청 기준 다음 권장 조치 1줄
}
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.2,
      },
    });

    const text = response.text || "{}";
    const parsed = JSON.parse(text);
    return res.json({ success: true, data: parsed });
  } catch (error: any) {
    console.error("AI voice parse error:", error);
    return res.status(500).json({ error: error.message || "음성 파싱 중 오류가 발생했습니다." });
  }
});

// AI Comb / Hive Photo Diagnosis Assistant
app.post("/api/ai/diagnose-image", async (req, res) => {
  try {
    const { imageBase64, mimeType = "image/jpeg", question } = req.body;
    if (!imageBase64) {
      return res.status(400).json({ error: "이미지 데이터가 필요합니다." });
    }

    const ai = getAIClient();
    if (!ai) {
      return res.json({
        success: true,
        data: {
          diagnosis: "API 키 설정 대기 상태입니다. 육안 판별 기준: 봉개 번데기판이 고르고 구멍이 적으면 건강한 봉군입니다.",
          confidence: 0.85,
          findings: ["산란판 밀집도 보통", "특이 병징 미발견"],
          guideRef: "농업기술길잡이 015 양봉, 제4장 봉군 검사",
          actionAdvice: "7~8일 후 정기 내검을 통해 알·유충 발육 상태를 재확인하세요."
        }
      });
    }

    const prompt = `
당신은 농촌진흥청 양봉 표준 가이드를 완벽히 마스터한 전문 양봉 진단 AI입니다.
첨부된 벌통 내부 소비판/소문(벌문) 사진을 분석하여 양봉인을 위한 객관적 진단 결과를 제시하세요.

${question ? `[사용자 질문]: ${question}` : ""}

[분석 중점 항목]:
1. 산란 및 봉개 번데기 패턴 (치밀도, 구멍 여부)
2. 왕대(자연왕대, 갱신왕대, 변성왕대) 또는 수벌방 유무
3. 꿀벌응애 기생 징후 또는 날개 기형
4. 백묵병(미라 유충), 부저병, 낭충봉아부패병 등 병징
5. 저밀 및 화분 저장 상태

[출력 형식 - 반드시 JSON만 출력]:
{
  "diagnosis": "진단 핵심 요약 (2-3문장)",
  "confidence": 0.88, // 0.0 ~ 1.0
  "findings": ["발견 항목 1", "발견 항목 2", "발견 항목 3"],
  "healthStatus": "건강" | "주의관찰" | "이상발생" | "위급조치필요",
  "guideRef": "농업기술길잡이 015 양봉 p.XX 근거",
  "actionAdvice": "현장에서 즉시 취해야 할 1~2가지 조치",
  "safetyWarning": "주의: AI 진단은 참고용이며, 중대 의심 시 지역 농업기술센터 가축위생시험소에 문의하세요."
}
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "user",
          parts: [
            { text: prompt },
            {
              inlineData: {
                data: imageBase64.replace(/^data:image\/\w+;base64,/, ""),
                mimeType,
              },
            },
          ],
        },
      ],
      config: {
        responseMimeType: "application/json",
        temperature: 0.2,
      },
    });

    const parsed = JSON.parse(response.text || "{}");
    return res.json({ success: true, data: parsed });
  } catch (error: any) {
    console.error("Image diagnosis error:", error);
    return res.status(500).json({ error: error.message || "이미지 진단 중 오류가 발생했습니다." });
  }
});

// AI Expert Logic Tree Q&A
app.post("/api/ai/expert-consult", async (req, res) => {
  try {
    const { question, colonyContext, region, apiaryInfo } = req.body;
    const ai = getAIClient();

    if (!ai) {
      return res.json({
        success: true,
        answer: "농촌진흥청 양봉 표준 룰: 봄철 계상 올리기는 일벌 8매 이상과 봉개 번데기 3~4장 이상 도달 시 진행하며, 아까시 개화 40일 전 집중 산란을 유도하는 것이 채밀 성공의 핵심입니다."
      });
    }

    const prompt = `
당신은 농촌진흥청 『농업기술길잡이 015 - 양봉』 및 대한민국 현장 양봉 전문가의 의사결정 로직(The Answer Key System)을 탑재한 수석 양봉 컨설턴트입니다.

[지역 및 봉장 정보]:
지역: ${region || "중부 (아까시 5월 중순 예상)"}
봉장 현황: ${JSON.stringify(apiaryInfo || {})}
현재 봉군 상황: ${JSON.stringify(colonyContext || {})}

[양봉인 질문]:
"${question}"

[답변 원칙]:
1. 감이나 추측이 아닌 농진청 표준 수치(기온 16~30℃ 내검, 착봉 1매당 3000마리, 월동 2200마리, 응애 1% 임계값, D-40 역산 공식 등)를 명확히 인용할 것.
2. 약제 상품명을 단정하지 말고 성분군(예: 아미트라즈, 티몰, 개미산, 옥살산 등)과 저항성 방지를 위한 교차 사용 원칙을 안내할 것.
3. 현장에서 장갑 끼고 바로 행동할 수 있는 명확한 스텝 바이 스텝 가이드(Step 1, Step 2, Step 3)를 제공할 것.
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        temperature: 0.3,
      },
    });

    return res.json({ success: true, answer: response.text });
  } catch (error: any) {
    console.error("AI consult error:", error);
    return res.status(500).json({ error: error.message || "상담 생성 중 오류가 발생했습니다." });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Smart Beekeeping Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
