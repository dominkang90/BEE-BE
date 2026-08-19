import React, { useState } from 'react';
import { calculateMiteInfestation, evaluateQueenCells, evaluateSuperAddition, evaluateWinteringFood } from '../services/rulesEngine';
import { motion, AnimatePresence } from 'motion/react';

type DiagnosticToolId = 'mite' | 'super' | 'queencell' | 'wintering' | 'symptoms';

export const RuleDiagnosticsView: React.FC = () => {
  const [activeTool, setActiveTool] = useState<DiagnosticToolId>('mite');

  // Mite state
  const [miteMethod, setMiteMethod] = useState<'가루설탕진탕법(일벌300마리)' | '바닥시트지낙하법(30분)' | '수벌방개봉검사'>('가루설탕진탕법(일벌300마리)');
  const [miteCount, setMiteCount] = useState<number>(4);
  const [sampleBeeCount, setSampleBeeCount] = useState<number>(300);
  const [recentChemical, setRecentChemical] = useState<string>('플루발리네이트(스트립제)');

  // Super box state
  const [superBeeFrames, setSuperBeeFrames] = useState<number>(8);
  const [superBroodFrames, setSuperBroodFrames] = useState<number>(3);

  // Queen cell state
  const [qcCount, setQcCount] = useState<number>(8);
  const [qcLocation, setQcLocation] = useState<'벌집하단' | '벌집주변부' | '일벌방확대변성'>('벌집하단');
  const [qcQueenSeen, setQcQueenSeen] = useState<boolean>(true);

  // Wintering state
  const [winterBeeFrames, setWinterBeeFrames] = useState<number>(6);
  const [winterHoneyFrames, setWinterHoneyFrames] = useState<number>(4);
  const [winterCapped, setWinterCapped] = useState<number>(75);

  // Calculate results
  const miteResult = calculateMiteInfestation(miteMethod, miteCount, sampleBeeCount, recentChemical);
  const superResult = evaluateSuperAddition({
    id: 'sim',
    colonyNumber: 1,
    species: '서양종(이탈리안)',
    boxType: '단상(1층)',
    queenStatus: '정상확인',
    frameCount: superBeeFrames,
    beeFrames: superBeeFrames,
    broodFrames: superBroodFrames,
    honeyFrames: 2,
    pollenFrames: 1,
    queenCellCount: 0,
    queenCellType: '없음',
    healthStatus: '건강강군',
    updatedAt: '',
  });
  const queenCellResult = evaluateQueenCells(qcCount, qcLocation, qcQueenSeen);
  const winterResult = evaluateWinteringFood(winterBeeFrames, winterHoneyFrames, winterCapped);

  const symptomList = [
    {
      symptom: '벌문(소문) 앞에 흰색/검은색 딱딱한 유충 미라가 버려져 있음',
      disease: '백묵병 (석고병 / Chalkbrood)',
      severity: '주의',
      treatment: '벌통 지면에서 20cm 이상 높이기, 환기 개선, 과습한 그늘 회피, 오염 소비 교체 및 강군 유지.',
    },
    {
      symptom: '소문 앞 기어다니는 날개 불구 어린 일벌 다수 + 번데기 머리 파손',
      disease: '꿀벌응애 / 날개불구바이러스(DWV)',
      severity: '주의',
      treatment: '즉시 기생률 진단 후 적정 방제약제(개미산, 티몰, 옥살산 등) 처리. 방치 시 월동벌 전멸.',
    },
    {
      symptom: '벌문 앞에 죽은 벌이 계속 쌓이고 벌통 바닥에서 벌들이 힘없이 꿈틀거림',
      disease: '기아 (먹이 고갈)',
      severity: '위험',
      treatment: '응급 농축 당액(설탕:물 2:1) 즉시 급여, 저밀 소비 긴급 지원.',
    },
  ];

  const toolTabs = [
    { id: 'mite' as const, label: '응애 기생률' },
    { id: 'super' as const, label: '계상 올리기' },
    { id: 'queencell' as const, label: '왕대 판별' },
    { id: 'wintering' as const, label: '월동 먹이' },
    { id: 'symptoms' as const, label: '이상 징후' },
  ];

  return (
    <div className="space-y-4 max-w-2xl mx-auto pb-16">
      {/* 1. Header */}
      <div className="border-b border-[#EFE9DD] pb-3 pt-1">
        <h1 className="text-xl font-black text-stone-900 tracking-tight">
          룰 진단 시뮬레이터
        </h1>
        <p className="text-xs text-stone-500 font-medium mt-0.5">
          농촌진흥청 양봉 015호 표준 의사결정 Answer Key
        </p>
      </div>

      {/* 2. Notice Callout */}
      <div className="bg-[#FAF1E3]/90 backdrop-blur-xs border border-[#F0DCB8]/70 rounded-2xl p-3.5 flex items-start gap-2.5 shadow-2xs">
        <div className="w-5 h-5 rounded-full bg-[#8C5824] text-white flex items-center justify-center shrink-0 mt-0.5 text-[11px] font-black">
          !
        </div>
        <p className="text-xs text-[#8C5824] leading-relaxed font-medium">
          실시간 검사 파라미터를 조절하여 농진청 표준 지침에 맞는 처치 가이드를 확인하세요.
        </p>
      </div>

      {/* 3. Segmented Tabs Switcher */}
      <div className="flex items-center gap-1 overflow-x-auto p-1 bg-white/80 backdrop-blur-md rounded-2xl border border-[#EFE9DD] shadow-2xs scrollbar-none">
        {toolTabs.map((tab) => {
          const isActive = activeTool === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTool(tab.id)}
              className={`flex-1 py-1.5 px-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer select-none text-center ${
                isActive
                  ? 'bg-[#FAF1E3] text-[#8C5824] border border-[#F0DCB8]/80'
                  : 'text-stone-400 hover:text-stone-700'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 4. Interactive Tool Content Canvas */}
      <div className="bg-white/90 backdrop-blur-md rounded-3xl p-5 border border-[#EFE9DD] shadow-2xs">
        <AnimatePresence mode="wait">
          {/* MITE TOOL */}
          {activeTool === 'mite' && (
            <motion.div
              key="tool-mite"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block text-stone-600 font-bold mb-1">진단 검사 방법</label>
                  <select
                    value={miteMethod}
                    onChange={(e) => setMiteMethod(e.target.value as any)}
                    className="w-full bg-[#FAF8F5] text-stone-900 font-bold p-2.5 rounded-xl border border-[#EFE9DD]"
                  >
                    <option value="가루설탕진탕법(일벌300마리)">가루설탕진탕법 (일벌 300마리)</option>
                    <option value="바닥시트지낙하법(30분)">바닥 시트지 낙하법 (30분)</option>
                    <option value="수벌방개봉검사">수벌방 개봉 검사 (100방)</option>
                  </select>
                </div>

                <div>
                  <div className="flex justify-between font-bold text-stone-700 mb-1">
                    <span>발견된 응애 수: <strong className="text-stone-900">{miteCount}마리</strong></span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="30"
                    value={miteCount}
                    onChange={(e) => setMiteCount(Number(e.target.value))}
                    className="w-full accent-[#8C5824] cursor-pointer"
                  />
                </div>
              </div>

              {/* Output Card */}
              <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#EFE9DD] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-stone-500">진단 결과</span>
                  <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-[#FAF1E3] text-[#8C5824] border border-[#F0DCB8]">
                    {miteResult.severity} ({miteResult.calculatedRate.toFixed(1)}%)
                  </span>
                </div>
                <p className="text-xs text-stone-700 leading-relaxed font-medium">
                  {miteResult.actionGuidance}
                </p>
              </div>
            </motion.div>
          )}

          {/* SUPER BOX TOOL */}
          {activeTool === 'super' && (
            <motion.div
              key="tool-super"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4 text-xs"
            >
              <div>
                <label className="block text-stone-600 font-bold mb-1">착봉 매수: {superBeeFrames}매</label>
                <input
                  type="range"
                  min="4"
                  max="10"
                  value={superBeeFrames}
                  onChange={(e) => setSuperBeeFrames(Number(e.target.value))}
                  className="w-full accent-[#8C5824] cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-stone-600 font-bold mb-1">봉개 번데기 매수: {superBroodFrames}장</label>
                <input
                  type="range"
                  min="1"
                  max="6"
                  value={superBroodFrames}
                  onChange={(e) => setSuperBroodFrames(Number(e.target.value))}
                  className="w-full accent-[#8C5824] cursor-pointer"
                />
              </div>

              <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#EFE9DD] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-stone-500">계상 적합도</span>
                  <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-[#FAF1E3] text-[#8C5824] border border-[#F0DCB8]">
                    {superResult.isEligible ? '계상 적기 ✓' : '보강 필요'}
                  </span>
                </div>
                <p className="text-xs text-stone-700 leading-relaxed font-medium">
                  {superResult.details}
                </p>
              </div>
            </motion.div>
          )}

          {/* QUEEN CELL TOOL */}
          {activeTool === 'queencell' && (
            <motion.div
              key="tool-queencell"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4 text-xs"
            >
              <div>
                <label className="block text-stone-600 font-bold mb-1">왕대 수: {qcCount}개</label>
                <input
                  type="range"
                  min="1"
                  max="20"
                  value={qcCount}
                  onChange={(e) => setQcCount(Number(e.target.value))}
                  className="w-full accent-[#8C5824] cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-stone-600 font-bold mb-1">왕대 위치</label>
                <select
                  value={qcLocation}
                  onChange={(e) => setQcLocation(e.target.value as any)}
                  className="w-full bg-[#FAF8F5] text-stone-900 font-bold p-2.5 rounded-xl border border-[#EFE9DD]"
                >
                  <option value="벌집하단">벌집 하단 (분봉왕대)</option>
                  <option value="벌집주변부">벌집 주변부 1~3개 (갱신왕대)</option>
                  <option value="일벌방확대변성">일벌방 급조 (변성왕대)</option>
                </select>
              </div>

              <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#EFE9DD] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-stone-500">판별 결과</span>
                  <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-[#FAF1E3] text-[#8C5824] border border-[#F0DCB8]">
                    {queenCellResult.type}
                  </span>
                </div>
                <p className="text-xs text-stone-700 leading-relaxed font-medium">
                  {queenCellResult.action}
                </p>
              </div>
            </motion.div>
          )}

          {/* WINTERING TOOL */}
          {activeTool === 'wintering' && (
            <motion.div
              key="tool-wintering"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4 text-xs"
            >
              <div>
                <label className="block text-stone-600 font-bold mb-1">월동 착봉: {winterBeeFrames}매</label>
                <input
                  type="range"
                  min="3"
                  max="8"
                  value={winterBeeFrames}
                  onChange={(e) => setWinterBeeFrames(Number(e.target.value))}
                  className="w-full accent-[#8C5824] cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-stone-600 font-bold mb-1">저밀소비: {winterHoneyFrames}장</label>
                <input
                  type="range"
                  min="1"
                  max="6"
                  value={winterHoneyFrames}
                  onChange={(e) => setWinterHoneyFrames(Number(e.target.value))}
                  className="w-full accent-[#8C5824] cursor-pointer"
                />
              </div>

              <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#EFE9DD] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-stone-500">월동 판정</span>
                  <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-[#FAF1E3] text-[#8C5824] border border-[#F0DCB8]">
                    {winterResult.isSufficient ? '월동 충족 ✓' : '보충 필요'}
                  </span>
                </div>
                <p className="text-xs text-stone-700 leading-relaxed font-medium">
                  {winterResult.recommendation}
                </p>
              </div>
            </motion.div>
          )}

          {/* SYMPTOMS BOOK */}
          {activeTool === 'symptoms' && (
            <motion.div
              key="tool-symptoms"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-2.5 text-xs"
            >
              {symptomList.map((item, idx) => (
                <div
                  key={`symp-${idx}`}
                  className="p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#EFE9DD] space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-stone-900 text-xs">
                      {item.disease}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#FAF1E3] text-[#8C5824]">
                      {item.severity}
                    </span>
                  </div>
                  <p className="text-stone-600 font-medium">{item.symptom}</p>
                  <p className="text-[#8C5824] font-bold pt-0.5">✓ {item.treatment}</p>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
