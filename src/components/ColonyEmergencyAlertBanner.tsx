import React, { useState } from 'react';
import { Colony } from '../types/beekeeping';
import { 
  AlertTriangle, 
  Crown, 
  Flame, 
  ArrowRight, 
  ShieldAlert, 
  CheckCircle2, 
  ChevronDown, 
  ChevronUp, 
  Sparkles,
  Info,
  Layers,
  HelpCircle
} from 'lucide-react';

interface ColonyEmergencyAlertBannerProps {
  colonies: Colony[];
  onOpenInspectionModal: (colonyNumber: number) => void;
  onNavigateTab: (tab: string) => void;
}

export const ColonyEmergencyAlertBanner: React.FC<ColonyEmergencyAlertBannerProps> = ({
  colonies,
  onOpenInspectionModal,
  onNavigateTab,
}) => {
  const [showRdaGuide, setShowRdaGuide] = useState<boolean>(true);

  // Identify Queen Loss & Swarm Risk Colonies
  const queenlessColonies = colonies.filter(
    (c) => c.healthStatus === '여왕망실' || c.queenStatus === '망실의심' || c.queenStatus === '무왕군확정'
  );

  const swarmColonies = colonies.filter(
    (c) => c.healthStatus === '분봉열발생' || (c.queenCellType && c.queenCellType.includes('분봉왕대'))
  );

  const totalEmergencyCount = queenlessColonies.length + swarmColonies.length;

  if (totalEmergencyCount === 0) {
    return null; // Don't render anything if all colonies are normal
  }

  return (
    <div className="rounded-2xl border-2 border-red-500 bg-gradient-to-br from-red-500/15 via-red-500/5 to-amber-500/10 p-4 sm:p-5 shadow-lg space-y-4 animate-in fade-in slide-in-from-top-3 duration-300">
      {/* Top Header Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-red-200/80 pb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center shadow-md animate-pulse shrink-0">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="bg-red-600 text-white text-[11px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-xs">
                긴급 봉군 이상 경보
              </span>
              <span className="text-xs font-extrabold text-red-900 bg-red-100 px-2 py-0.5 rounded-md border border-red-300">
                총 {totalEmergencyCount}개 봉군 집중 처치 요망
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-black text-stone-950 mt-0.5 break-keep">
              여왕망실 및 분봉열 발생 봉군 감지 (즉시 현장 조치 필요)
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <button
            onClick={() => setShowRdaGuide(!showRdaGuide)}
            className="flex items-center gap-1 text-xs font-bold text-red-800 hover:text-red-950 bg-red-100/80 hover:bg-red-200 px-2.5 py-1.5 rounded-lg transition cursor-pointer"
          >
            <span>농진청 비상 가이드</span>
            {showRdaGuide ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={() => onNavigateTab('colonies')}
            className="flex items-center gap-1 text-xs font-black text-white bg-stone-900 hover:bg-stone-800 px-3 py-1.5 rounded-lg shadow-sm transition cursor-pointer whitespace-nowrap active:scale-95"
          >
            <span>봉군 관리 이동</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Emergency Columns Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {/* 1. Queen Loss Alert Box */}
        {queenlessColonies.length > 0 && (
          <div className="bg-white/95 rounded-xl p-3.5 border border-red-300 shadow-xs space-y-2.5 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-red-700 font-black text-sm">
                  <Crown className="w-4 h-4 text-red-600" />
                  <span>👑 여왕망실 / 무왕군 ({queenlessColonies.length}통)</span>
                </div>
                <span className="text-[10px] bg-red-600 text-white font-extrabold px-2 py-0.5 rounded-full">
                  산란 중단 위기
                </span>
              </div>
              <p className="text-xs text-stone-600 leading-relaxed">
                여왕벌 소실 시 3~4일 내 일벌 산란이 시작되어 봉군이 자멸할 수 있습니다.
              </p>

              {/* Affected Colonies Badges */}
              <div className="space-y-1.5 pt-1">
                {queenlessColonies.map((colony) => (
                  <div 
                    key={colony.id}
                    className="flex items-center justify-between bg-red-50/80 p-2 rounded-lg border border-red-200 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-black text-red-950 bg-red-200 px-2 py-0.5 rounded">
                        #{colony.colonyNumber}번통
                      </span>
                      <span className="text-stone-700 font-medium truncate max-w-[130px] sm:max-w-[180px]">
                        상태: {colony.queenStatus} ({colony.boxType})
                      </span>
                    </div>
                    <button
                      onClick={() => onOpenInspectionModal(colony.colonyNumber)}
                      className="bg-red-600 hover:bg-red-700 text-white font-black px-2.5 py-1 rounded-md text-[11px] transition cursor-pointer shrink-0 active:scale-95"
                    >
                      긴급 내검
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Queen Loss Action Directive */}
            <div className="bg-red-50 p-2.5 rounded-lg border border-red-200/80 text-[11px] text-red-950 space-y-1 mt-2">
              <div className="font-bold flex items-center gap-1">
                <AlertTriangle className="w-3 h-3 text-red-600 shrink-0" />
                <span>RDA 권장 즉시 조치:</span>
              </div>
              <p className="leading-snug text-stone-700">
                1) 예비 교미상 신여왕 유입 (격리망 2일 후 석방) 또는 2) 유충판 1매 투입해 변성왕대 유도, 또는 3) 세력 약화 시 유왕군과 신문지 합봉.
              </p>
            </div>
          </div>
        )}

        {/* 2. Swarming Fever Alert Box */}
        {swarmColonies.length > 0 && (
          <div className="bg-white/95 rounded-xl p-3.5 border border-amber-400 shadow-xs space-y-2.5 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-amber-800 font-black text-sm">
                  <Flame className="w-4 h-4 text-amber-600" />
                  <span>🐝 분봉열 발생 / 왕대 조성 ({swarmColonies.length}통)</span>
                </div>
                <span className="text-[10px] bg-amber-600 text-white font-extrabold px-2 py-0.5 rounded-full">
                  일벌 이탈 임박
                </span>
              </div>
              <p className="text-xs text-stone-600 leading-relaxed">
                벌집 하단 다수 왕대 형성 시 40~60%의 일벌과 구여왕이 외부로 탈출(분봉)합니다.
              </p>

              {/* Affected Colonies Badges */}
              <div className="space-y-1.5 pt-1">
                {swarmColonies.map((colony) => (
                  <div 
                    key={colony.id}
                    className="flex items-center justify-between bg-amber-50/80 p-2 rounded-lg border border-amber-200 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-black text-amber-950 bg-amber-200 px-2 py-0.5 rounded">
                        #{colony.colonyNumber}번통
                      </span>
                      <span className="text-stone-700 font-medium truncate max-w-[130px] sm:max-w-[180px]">
                        왕대 {colony.queenCellCount}개 ({colony.queenCellType})
                      </span>
                    </div>
                    <button
                      onClick={() => onOpenInspectionModal(colony.colonyNumber)}
                      className="bg-amber-600 hover:bg-amber-700 text-white font-black px-2.5 py-1 rounded-md text-[11px] transition cursor-pointer shrink-0 active:scale-95"
                    >
                      긴급 내검
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Swarming Action Directive */}
            <div className="bg-amber-50 p-2.5 rounded-lg border border-amber-200/80 text-[11px] text-amber-950 space-y-1 mt-2">
              <div className="font-bold flex items-center gap-1">
                <AlertTriangle className="w-3 h-3 text-amber-600 shrink-0" />
                <span>RDA 권장 즉시 조치:</span>
              </div>
              <p className="leading-snug text-stone-700">
                1) 분봉왕대 전면 제거 및 소비 간격 확장, 2) 2단 계상 올려 산란 공간 확보, 3) 억제 불가 시 구여왕을 분리해 인공분봉(소분봉) 실시.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Collapsible Detailed RDA Field Manual */}
      {showRdaGuide && (
        <div className="bg-stone-900 text-stone-200 p-3.5 rounded-xl border border-stone-800 text-xs space-y-2">
          <div className="flex items-center gap-1.5 text-amber-400 font-bold">
            <Sparkles className="w-4 h-4" />
            <span>농촌진흥청 『농업기술길잡이 015 – 양봉』 긴급 조치 프로토콜</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[11px] text-stone-300 leading-relaxed pt-1">
            <div className="p-2 bg-stone-800/80 rounded-lg border border-stone-700">
              <strong className="text-amber-300 block mb-0.5">📌 여왕벌 망실(무왕군) 대처법</strong>
              일벌 산란이 시작되기 전(망실 7일 이내) 교미 완료된 신여왕을 유입망에 넣어 48시간 적응 후 방사합니다. 유입 여왕이 없을 경우 봉개번데기판 1매를 보충하거나 인근 정상군과 신문지 합봉법으로 통합하세요.
            </div>
            <div className="p-2 bg-stone-800/80 rounded-lg border border-stone-700">
              <strong className="text-amber-300 block mb-0.5">📌 분봉열(Swarming) 억제법</strong>
              착봉이 넘치는 과밀 상태가 주원인입니다. 저밀 소비를 빼내어 채밀하고, 빈 소초광을 중앙에 삽입하여 산란 공간을 넓혀주며, 소문 환기창을 최대로 개방하여 내부 온도를 낮추세요.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
