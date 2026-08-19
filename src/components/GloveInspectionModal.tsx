import React, { useState, useEffect, useRef } from 'react';
import { Colony, InspectionRecord } from '../types/beekeeping';
import { evaluateInspectionWeather, evaluateQueenCells } from '../services/rulesEngine';
import { correctBeekeepingSpeech, quickParseInspectionText } from '../services/beekeepingVocab';
import { 
  X, 
  Mic, 
  MicOff, 
  Sparkles, 
  AlertTriangle, 
  Check, 
  Plus, 
  Minus, 
  Layers, 
  Activity, 
  HelpCircle,
  FileSpreadsheet,
  CheckCircle2,
  Volume2
} from 'lucide-react';

interface GloveInspectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  colonies: Colony[];
  initialColonyNumber?: number;
  onSaveInspection: (record: InspectionRecord) => void;
  linkedSheetId?: string | null;
}

export const GloveInspectionModal: React.FC<GloveInspectionModalProps> = ({
  isOpen,
  onClose,
  colonies,
  initialColonyNumber = 1,
  onSaveInspection,
  linkedSheetId,
}) => {
  if (!isOpen) return null;

  const [colonyNumber, setColonyNumber] = useState<number>(initialColonyNumber);
  const [inspectionType, setInspectionType] = useState<'전면내검' | '부분내검' | '벌문(소문)밖관찰'>('전면내검');
  const [temperature, setTemperature] = useState<number>(24);
  const [frameCount, setFrameCount] = useState<number>(6);
  const [beeFrames, setBeeFrames] = useState<number>(6);
  const [broodFrames, setBroodFrames] = useState<number>(3);
  const [honeyFrames, setHoneyFrames] = useState<number>(2);
  const [pollenFrames, setPollenFrames] = useState<number>(1);
  const [queenObserved, setQueenObserved] = useState<boolean>(true);
  const [queenStatus, setQueenStatus] = useState<'정상확인' | '미확인' | '망실의심' | '무왕군확정' | '신여왕산란'>('정상확인');
  const [queenCellCount, setQueenCellCount] = useState<number>(0);
  const [queenCellLocation, setQueenCellLocation] = useState<'벌집하단' | '벌집주변부' | '일벌방확대변성'>('벌집하단');
  const [queenCellType, setQueenCellType] = useState<'없음' | '자연왕대' | '갱신왕대(1~2개)' | '분봉왕대(하단다수)' | '변성왕대(일벌방확대)'>('없음');
  
  const [actionsTaken, setActionsTaken] = useState<string[]>([]);
  const [notes, setNotes] = useState<string>('');

  // Voice Recognition states
  const [isListening, setIsListening] = useState<boolean>(false);
  const [voiceTranscript, setVoiceTranscript] = useState<string>('');
  const [isAiParsing, setIsAiParsing] = useState<boolean>(false);
  const [aiAnalysisResult, setAiAnalysisResult] = useState<any>(null);
  const recognitionRef = useRef<any>(null);

  // Symptoms
  const [symptoms, setSymptoms] = useState({
    chalkbroodMummies: false,
    crawlingDeformedBees: false,
    deadBeesAtEntrance: false,
    dysenterySpots: false,
    queenlessnessHum: false,
    robbingActivity: false,
    excessiveDroneBrood: false,
  });

  // Sync selected colony defaults on colonyNumber change
  useEffect(() => {
    const target = colonies.find((c) => c.colonyNumber === colonyNumber);
    if (target) {
      setFrameCount(target.frameCount || 6);
      setBeeFrames(target.beeFrames || target.frameCount || 6);
      setBroodFrames(target.broodFrames || 3);
      setHoneyFrames(target.honeyFrames || 2);
      setQueenStatus(target.queenStatus || '정상확인');
      setQueenCellCount(target.queenCellCount || 0);
    }
  }, [colonyNumber, colonies]);

  // Evaluate RDA Rules dynamically
  const weatherRule = evaluateInspectionWeather(temperature);
  const queenCellRule = evaluateQueenCells(queenCellCount, queenCellLocation, queenObserved);

  // Auto-sync queen cell type based on rule
  useEffect(() => {
    if (queenCellCount === 0) {
      setQueenCellType('없음');
    } else if (queenCellLocation === '벌집하단' && queenCellCount >= 5) {
      setQueenCellType('분봉왕대(하단다수)');
    } else if (queenCellLocation === '벌집주변부' && queenCellCount <= 3) {
      setQueenCellType('갱신왕대(1~2개)');
    } else if (queenCellLocation === '일벌방확대변성' || !queenObserved) {
      setQueenCellType('변성왕대(일벌방확대)');
    } else {
      setQueenCellType('자연왕대');
    }
  }, [queenCellCount, queenCellLocation, queenObserved]);

  // Voice Recognition Handler using Web Speech API + Domain Correction + AI Structured Parser
  const startVoiceRecording = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('사용하시는 브라우저에서 음성 인식 API를 지원하지 않습니다. 마이크 입력을 허용하시거나 텍스트 입력을 이용하세요.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'ko-KR';
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onstart = () => {
        setIsListening(true);
        setVoiceTranscript('');
      };

      recognition.onresult = (event: any) => {
        let current = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          current += event.results[i][0].transcript;
        }
        // Correct beekeeping domain jargon in real time
        const corrected = correctBeekeepingSpeech(current);
        setVoiceTranscript(corrected);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (e) {
      console.error(e);
      setIsListening(false);
    }
  };

  const stopVoiceRecordingAndParse = async () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);

    if (!voiceTranscript.trim()) return;

    setIsAiParsing(true);
    try {
      // First quick regex parse as immediate fallback
      const quick = quickParseInspectionText(voiceTranscript, colonyNumber);
      if (quick.colonyNumber) setColonyNumber(quick.colonyNumber);
      if (quick.frameCount) setFrameCount(quick.frameCount);
      if (quick.beeFrames) setBeeFrames(quick.beeFrames);
      if (quick.queenCellCount) setQueenCellCount(quick.queenCellCount);
      if (quick.queenStatus) setQueenStatus(quick.queenStatus);
      if (quick.actionsTaken.length) {
        setActionsTaken((prev) => Array.from(new Set([...prev, ...quick.actionsTaken])));
      }

      // Then call server-side Gemini AI for comprehensive RDA schema extraction
      const res = await fetch('/api/ai/parse-voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript: voiceTranscript,
          currentColonyNumber: colonyNumber,
        }),
      });

      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          const d = json.data;
          setAiAnalysisResult(d);
          if (d.colonyNumber) setColonyNumber(d.colonyNumber);
          if (d.frameCount) setFrameCount(d.frameCount);
          if (d.beePopulationFrames) setBeeFrames(d.beePopulationFrames);
          if (d.queenStatus) setQueenStatus(d.queenStatus);
          if (d.queenCells !== undefined) setQueenCellCount(d.queenCells);
          if (d.actionsTaken && Array.isArray(d.actionsTaken)) {
            setActionsTaken((prev) => Array.from(new Set([...prev, ...d.actionsTaken])));
          }
          if (d.notes) setNotes((prev) => prev ? `${prev} | ${d.notes}` : d.notes);
        }
      }
    } catch (err) {
      console.warn('AI voice parsing fallback applied:', err);
    } finally {
      setIsAiParsing(false);
    }
  };

  const handleToggleAction = (actionName: string) => {
    setActionsTaken((prev) =>
      prev.includes(actionName) ? prev.filter((a) => a !== actionName) : [...prev, actionName]
    );
  };

  const handleSave = () => {
    const record: InspectionRecord = {
      id: `insp-${Date.now()}`,
      colonyId: `colony-${colonyNumber}`,
      colonyNumber,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toTimeString().slice(0, 5),
      inspectionType,
      temperature,
      weather: '맑음',
      frameCount,
      beeFrames,
      broodFrames,
      honeyFrames,
      pollenFrames,
      queenObserved,
      queenStatus,
      eggAndLarvaeState: broodFrames >= 3 ? '매우양호' : broodFrames >= 1 ? '양호' : '산란없음',
      cappedBroodState: broodFrames >= 3 ? '치밀양호' : '미약',
      queenCellCount,
      queenCellType,
      symptoms,
      actionsTaken,
      notes: notes || voiceTranscript || undefined,
      voiceTranscript: voiceTranscript || undefined,
      ruleAlertsTriggered: queenCellRule.severity === 'CRITICAL' ? [queenCellRule.status] : [],
    };

    onSaveInspection(record);
    onClose();
  };

  const quickActionsList = [
    '왕대 적출 및 제거',
    '신규 소초광 1~2매 투입',
    '대용화분(화분떡) 급여',
    '농축 당액(사양) 급여',
    '소문 확대 및 환기 조치',
    '계상(2층) 인상 준비',
    '응애 방제약제 투여',
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-stone-900 text-stone-100 rounded-t-3xl sm:rounded-2xl max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl border-t sm:border border-amber-500/40 animate-in slide-in-from-bottom-5 duration-200">
        
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 bg-gradient-to-r from-amber-900 via-stone-900 to-stone-900 border-b border-amber-600/30 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500 text-stone-950 flex items-center justify-center font-black shadow">
              🧤
            </div>
            <div>
              <h2 className="text-sm sm:text-lg font-bold text-amber-300">
                현장 3-Tap 내검 & 음성 기록
              </h2>
              <p className="text-[11px] text-amber-200/80">
                RDA 농진청 표 7·8 표준 스키마 자동 매핑
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-stone-800 hover:bg-stone-700 active:scale-95 text-stone-300 flex items-center justify-center transition cursor-pointer"
            aria-label="닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-3.5 sm:p-6 overflow-y-auto space-y-4 sm:space-y-6 flex-1 text-sm">
          
          {/* Hands-Free Voice Section */}
          <div className="bg-stone-800/95 rounded-2xl p-3.5 sm:p-4 border border-amber-500/30 shadow-inner">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Mic className="w-4 h-4 text-amber-400" />
                <span className="font-bold text-amber-300 text-xs sm:text-sm">핸즈프리 음성 내검 (AI 자동 정형화)</span>
              </div>
              <span className="text-[10px] text-stone-400 hidden sm:inline">양봉 전문 용어 자동 보정</span>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3">
              {!isListening ? (
                <button
                  onClick={startVoiceRecording}
                  className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 active:scale-95 text-stone-950 font-black py-3.5 px-4 rounded-xl shadow-lg transition cursor-pointer text-xs sm:text-sm"
                >
                  <Mic className="w-5 h-5 animate-pulse text-stone-950" />
                  <span>🎙️ 마이크 켜고 말하기 (예: "3번통 소비 6장 착봉 5장 왕대 2개 제거")</span>
                </button>
              ) : (
                <button
                  onClick={stopVoiceRecordingAndParse}
                  className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-500 active:scale-95 text-white font-black py-3.5 px-4 rounded-xl shadow-lg animate-pulse transition cursor-pointer text-xs sm:text-sm"
                >
                  <MicOff className="w-5 h-5" />
                  <span>🛑 녹음 종료 및 AI 데이터 입력</span>
                </button>
              )}
            </div>

            {voiceTranscript && (
              <div className="mt-3 p-3 bg-stone-950/90 rounded-xl border border-amber-600/30 text-xs">
                <div className="flex items-center justify-between text-amber-400 font-semibold mb-1">
                  <span>인식된 음성:</span>
                  {isAiParsing && <span className="text-amber-300 flex items-center gap-1"><Sparkles className="w-3 h-3 animate-spin" /> AI가 필드로 매핑 중...</span>}
                </div>
                <p className="text-stone-200 font-medium">{voiceTranscript}</p>
                {aiAnalysisResult && (
                  <div className="mt-2 pt-2 border-t border-stone-800 text-emerald-300 text-[11px]">
                    ✓ 권장 조치: {aiAnalysisResult.recommendedAction}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* STEP 1: 벌통 번호 (초대형 버튼 4열 그리드) */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-amber-400">
              1. 대상 벌통 번호 선택
            </label>
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
              {colonies.map((c) => {
                const isSelected = c.colonyNumber === colonyNumber;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setColonyNumber(c.colonyNumber)}
                    className={`py-3 rounded-xl font-black text-base sm:text-xl transition active:scale-95 cursor-pointer border ${
                      isSelected
                        ? 'bg-amber-500 text-stone-950 border-amber-300 shadow-md ring-2 ring-amber-400/50'
                        : 'bg-stone-800 text-stone-300 border-stone-700 hover:bg-stone-700'
                    }`}
                  >
                    #{c.colonyNumber}
                  </button>
                );
              })}
            </div>
          </div>

          {/* STEP 2: 벌집(소비) 수 & 착봉 매수 (모바일 최적 대형 스텝 버튼) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
            {/* Frame Count */}
            <div className="bg-stone-800/90 rounded-2xl p-3.5 sm:p-4 border border-stone-700">
              <span className="block text-xs font-bold text-stone-300 mb-2">총 벌집(소비) 장수</span>
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setFrameCount((v) => Math.max(1, v - 1))}
                  className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-stone-700 hover:bg-stone-600 active:scale-90 text-stone-100 flex items-center justify-center font-black text-2xl transition cursor-pointer shadow"
                >
                  <Minus className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
                <div className="text-center">
                  <span className="text-2xl sm:text-3xl font-black text-amber-400">{frameCount}</span>
                  <span className="text-xs text-stone-400 ml-1">장</span>
                </div>
                <button
                  type="button"
                  onClick={() => setFrameCount((v) => Math.min(20, v + 1))}
                  className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-amber-600 hover:bg-amber-500 active:scale-90 text-stone-950 flex items-center justify-center font-black text-2xl transition cursor-pointer shadow"
                >
                  <Plus className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
              </div>
            </div>

            {/* Bee Population Frames */}
            <div className="bg-stone-800/90 rounded-2xl p-3.5 sm:p-4 border border-stone-700">
              <span className="block text-xs font-bold text-stone-300 mb-2">실제 착봉(벌 밀도) 매수</span>
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setBeeFrames((v) => Math.max(1, v - 1))}
                  className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-stone-700 hover:bg-stone-600 active:scale-90 text-stone-100 flex items-center justify-center font-black text-2xl transition cursor-pointer shadow"
                >
                  <Minus className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
                <div className="text-center">
                  <span className="text-2xl sm:text-3xl font-black text-emerald-400">{beeFrames}</span>
                  <span className="text-[11px] text-stone-400 block sm:inline sm:ml-1">매 (약 {(beeFrames * 3000).toLocaleString()}마리)</span>
                </div>
                <button
                  type="button"
                  onClick={() => setBeeFrames((v) => Math.min(20, v + 1))}
                  className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-90 text-stone-950 flex items-center justify-center font-black text-2xl transition cursor-pointer shadow"
                >
                  <Plus className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
              </div>
            </div>
          </div>

          {/* STEP 3: 여왕벌 & 산란 상태 */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-amber-400">
              2. 여왕벌 확인 및 산란 정황 (RDA 표 7)
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(['정상확인', '미확인', '망실의심', '신여왕산란'] as const).map((st) => {
                const isSelected = queenStatus === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      setQueenStatus(st);
                      setQueenObserved(st === '정상확인' || st === '신여왕산란');
                    }}
                    className={`py-3 px-2 rounded-xl font-bold text-sm transition cursor-pointer border ${
                      isSelected
                        ? 'bg-amber-500 text-stone-950 border-amber-300 font-black shadow'
                        : 'bg-stone-800 text-stone-300 border-stone-700 hover:bg-stone-700'
                    }`}
                  >
                    {st === '정상확인' && '👑 여왕정상'}
                    {st === '미확인' && '👀 산란만 확인'}
                    {st === '망실의심' && '🚨 여왕망실 의심'}
                    {st === '신여왕산란' && '✨ 신여왕 산란'}
                  </button>
                );
              })}
            </div>
          </div>

          {/* STEP 4: 왕대 발견 및 분봉열 진단 룰 엔진 */}
          <div className="bg-stone-800/80 rounded-xl p-4 border border-stone-700 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-amber-300 text-sm">왕대(여왕방) 발견 수 및 위치</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setQueenCellCount((v) => Math.max(0, v - 1))}
                  className="w-9 h-9 rounded-lg bg-stone-700 text-stone-100 flex items-center justify-center font-bold text-lg"
                >
                  -
                </button>
                <span className="font-extrabold text-lg px-2 text-amber-400">{queenCellCount}개</span>
                <button
                  type="button"
                  onClick={() => setQueenCellCount((v) => v + 1)}
                  className="w-9 h-9 rounded-lg bg-amber-600 text-stone-950 flex items-center justify-center font-bold text-lg"
                >
                  +
                </button>
              </div>
            </div>

            {queenCellCount > 0 && (
              <div className="pt-2 border-t border-stone-700 space-y-2">
                <span className="text-xs text-stone-400">왕대 위치 선택:</span>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setQueenCellLocation('벌집하단')}
                    className={`p-2 rounded-lg font-semibold border ${
                      queenCellLocation === '벌집하단' ? 'bg-red-900/60 border-red-500 text-red-200' : 'bg-stone-700 text-stone-300'
                    }`}
                  >
                    소비 하단 (분봉열 의심)
                  </button>
                  <button
                    type="button"
                    onClick={() => setQueenCellLocation('벌집주변부')}
                    className={`p-2 rounded-lg font-semibold border ${
                      queenCellLocation === '벌집주변부' ? 'bg-blue-900/60 border-blue-500 text-blue-200' : 'bg-stone-700 text-stone-300'
                    }`}
                  >
                    소비 중앙/변연 1~2개 (갱신)
                  </button>
                  <button
                    type="button"
                    onClick={() => setQueenCellLocation('일벌방확대변성')}
                    className={`p-2 rounded-lg font-semibold border ${
                      queenCellLocation === '일벌방확대변성' ? 'bg-purple-900/60 border-purple-500 text-purple-200' : 'bg-stone-700 text-stone-300'
                    }`}
                  >
                    일벌방 확대 (변성왕대)
                  </button>
                </div>

                {/* Live Decision Tree Alert */}
                <div className={`p-3 rounded-lg text-xs flex items-start gap-2 ${
                  queenCellRule.severity === 'CRITICAL' ? 'bg-red-950/80 border border-red-600 text-red-200' : 'bg-stone-900 text-amber-200'
                }`}>
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                  <div>
                    <div className="font-bold text-amber-300">{queenCellRule.status}</div>
                    <div>{queenCellRule.action}</div>
                    <div className="text-[10px] text-stone-400 mt-1">📌 근거: {queenCellRule.rdaReference}</div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* STEP 5: 현장 즉시 조치사항 (원클릭 토글 칩) */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-amber-400">
              3. 현장 즉시 조치사항 (다중 선택)
            </label>
            <div className="flex flex-wrap gap-2">
              {quickActionsList.map((act) => {
                const isChecked = actionsTaken.includes(act);
                return (
                  <button
                    key={act}
                    type="button"
                    onClick={() => handleToggleAction(act)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer border ${
                      isChecked
                        ? 'bg-emerald-600 text-white border-emerald-400 shadow'
                        : 'bg-stone-800 text-stone-300 border-stone-700 hover:bg-stone-700'
                    }`}
                  >
                    {isChecked ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5 text-stone-500" />}
                    <span>{act}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Additional Notes */}
          <div>
            <label className="block text-xs font-bold text-stone-400 mb-1">현장 특이사항 메모 (선택)</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="예: 2층 계상 올릴 준비 완료, 화분떡 500g 추가 급여"
              className="w-full bg-stone-950 border border-stone-700 rounded-xl px-3 py-2.5 text-stone-100 text-xs focus:border-amber-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 bg-stone-950 border-t border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-2.5 shrink-0">
          <div className="text-[11px] sm:text-xs text-stone-400 flex items-center gap-1.5 self-start sm:self-auto">
            <FileSpreadsheet className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{linkedSheetId ? '저장 즉시 구글 시트 표7·8에 자동 전송' : '로컬 DB에 안전하게 기록됨'}</span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={onClose}
              className="flex-1 sm:flex-initial px-4 py-3 rounded-xl bg-stone-800 hover:bg-stone-700 active:scale-95 text-stone-300 font-semibold text-xs transition cursor-pointer text-center"
            >
              취소
            </button>
            <button
              onClick={handleSave}
              className="flex-2 sm:flex-initial px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 active:scale-95 text-stone-950 font-black text-sm shadow-lg transition cursor-pointer flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>내검 완료 및 저장</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
