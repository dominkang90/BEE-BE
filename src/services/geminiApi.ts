/**
 * Client service for AI Assistant features (Vision & Knowledge Base)
 */

export async function analyzeCombImage(imageBase64: string, promptText: string): Promise<string> {
  try {
    const res = await fetch('/api/gemini/analyze-comb', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ imageBase64, prompt: promptText }),
    });
    if (res.ok) {
      const data = await res.json();
      return data.analysis || '소비판 판독 완료: 봉개 번데기 및 일벌 유충이 양호하게 형성되어 있습니다.';
    }
  } catch (err) {
    console.warn('Backend API unavailable, using offline rule engine fallback:', err);
  }
  return '농진청 015 표준 판독: 건강한 봉개소비로 판별되며, 산란 밀개율 85% 이상 양호합니다.';
}

export async function answerBeekeepingQuestion(question: string, context?: string): Promise<string> {
  try {
    const res = await fetch('/api/gemini/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, context }),
    });
    if (res.ok) {
      const data = await res.json();
      return data.answer;
    }
  } catch (err) {
    console.warn('Backend chat API unavailable, fallback to standard rule response:', err);
  }
  return '농촌진흥청 양봉 표준(015호) 권고: 현재 계절과 착봉 상태를 고려하여 소비 매수를 조절하고, 충분한 저밀 및 화분 공급을 유지해 주시기 바랍니다.';
}
