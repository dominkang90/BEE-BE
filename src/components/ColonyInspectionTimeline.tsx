import React from 'react';
import { InspectionRecord } from '../types/beekeeping';
import { 
  Calendar, 
  Clock, 
  Sun, 
  Wind, 
  CheckCircle2, 
  AlertTriangle, 
  Crown, 
  Flame, 
  Layers, 
  Thermometer, 
  Activity,
  Plus,
  ShieldAlert,
  FileText,
  Eye,
  Hand
} from 'lucide-react';

interface ColonyInspectionTimelineProps {
  colonyNumber: number;
  inspections: InspectionRecord[];
  onOpenInspectionModal?: (colonyNumber: number) => void;
  compact?: boolean;
}

export const ColonyInspectionTimeline: React.FC<ColonyInspectionTimelineProps> = ({
  colonyNumber,
  inspections,
  onOpenInspectionModal,
  compact = false,
}) => {
  // Filter and sort inspections for this specific colony (newest first)
  const colonyInspections = inspections
    .filter((i) => i.colonyNumber === colonyNumber)
    .sort((a, b) => new Date(`${b.date}T${b.time || '00:00'}`).getTime() - new Date(`${a.date}T${a.time || '00:00'}`).getTime());

  if (colonyInspections.length === 0) {
    return (
      <div className="bg-stone-50 rounded-2xl p-6 text-center border border-dashed border-stone-300 space-y-3">
        <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
          <Calendar className="w-5 h-5" />
        </div>
        <div>
          <h4 className="font-black text-stone-900 text-sm">기록된 과거 내검 이력이 없습니다</h4>
          <p className="text-xs text-stone-500 mt-0.5">
            #{colonyNumber}번 벌통의 첫 번째 현장 내검 기록을 작성해 보세요.
          </p>
        </div>
        {onOpenInspectionModal && (
          <button
            onClick={() => onOpenInspectionModal(colonyNumber)}
            className="inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-stone-950 font-black px-4 py-2 rounded-xl text-xs shadow-sm transition cursor-pointer active:scale-95"
          >
            <Hand className="w-3.5 h-3.5" />
            <span>#{colonyNumber}번통 3탭 내검 시작</span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header Summary */}
      <div className="flex items-center justify-between text-xs text-stone-600 bg-stone-100/80 px-3.5 py-2 rounded-xl border border-stone-200">
        <span className="font-bold text-stone-800">
          누적 내검 기록 <strong className="text-amber-900 font-black">{colonyInspections.length}건</strong>
        </span>
        <span className="text-[11px] text-stone-500">
          최근 내검: <strong className="text-stone-800">{colonyInspections[0].date} ({colonyInspections[0].time})</strong>
        </span>
      </div>

      {/* Vertical Timeline Tree */}
      <div className="relative pl-6 space-y-5 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-amber-300">
        {colonyInspections.map((insp, idx) => {
          const isLatest = idx === 0;
          const hasSwarmAlert = insp.queenCellCount > 0 && insp.queenCellType.includes('분봉왕대');
          const isQueenless = insp.queenStatus === '망실의심' || insp.queenStatus === '무왕군확정';

          return (
            <div key={insp.id} className="relative group">
              {/* Timeline Dot Icon */}
              <div 
                className={`absolute -left-6 top-1 w-5 h-5 rounded-full border-2 flex items-center justify-center shadow-xs transition-all ${
                  isLatest
                    ? 'bg-amber-500 border-amber-600 ring-4 ring-amber-200 text-stone-950 scale-110'
                    : hasSwarmAlert
                    ? 'bg-red-500 border-red-600 text-white'
                    : isQueenless
                    ? 'bg-purple-500 border-purple-600 text-white'
                    : 'bg-white border-amber-400 text-amber-800'
                }`}
              >
                <div className="w-1.5 h-1.5 rounded-full bg-current" />
              </div>

              {/* Inspection Record Card */}
              <div className={`rounded-xl p-3.5 border transition-all ${
                isLatest
                  ? 'bg-white border-amber-400 shadow-sm ring-1 ring-amber-400/30'
                  : 'bg-stone-50/90 border-stone-200 hover:bg-white hover:border-stone-300'
              }`}>
                {/* Date & Weather Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 border-b border-stone-200/70 pb-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-black text-stone-900 text-xs sm:text-sm">
                      {insp.date} <span className="text-stone-500 font-normal text-xs">({insp.time})</span>
                    </span>

                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                      insp.inspectionType === '전면내검'
                        ? 'bg-amber-100 text-amber-900 border border-amber-300'
                        : 'bg-stone-200 text-stone-700'
                    }`}>
                      {insp.inspectionType}
                    </span>

                    {isLatest && (
                      <span className="text-[9px] bg-emerald-600 text-white font-extrabold px-1.5 py-0.5 rounded shadow-2xs">
                        최신
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-[11px] text-stone-600">
                    <span className="flex items-center gap-1 font-semibold">
                      <Thermometer className="w-3.5 h-3.5 text-amber-600" />
                      <span>{insp.temperature}℃</span>
                    </span>
                    <span className="text-stone-400">•</span>
                    <span>{insp.weather}</span>
                  </div>
                </div>

                {/* Main Inspection Metrics Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 my-2.5 text-xs">
                  <div className="bg-stone-100/90 p-2 rounded-lg border border-stone-200/80">
                    <span className="text-[10px] font-bold text-stone-500 block">소비 & 착봉</span>
                    <div className="font-extrabold text-stone-900">
                      총 {insp.frameCount}매 / <strong className="text-emerald-700 font-black">{insp.beeFrames}매 착봉</strong>
                    </div>
                  </div>

                  <div className="bg-stone-100/90 p-2 rounded-lg border border-stone-200/80">
                    <span className="text-[10px] font-bold text-stone-500 block">여왕벌 상태</span>
                    <div className={`font-black ${
                      isQueenless ? 'text-purple-700' : 'text-stone-900'
                    }`}>
                      {insp.queenStatus}
                    </div>
                  </div>

                  <div className="bg-stone-100/90 p-2 rounded-lg border border-stone-200/80">
                    <span className="text-[10px] font-bold text-stone-500 block">산란 및 봉개</span>
                    <div className="font-extrabold text-stone-900">
                      {insp.eggAndLarvaeState || '산란확인'}
                    </div>
                  </div>

                  <div className="bg-stone-100/90 p-2 rounded-lg border border-stone-200/80">
                    <span className="text-[10px] font-bold text-stone-500 block">왕대 발생</span>
                    <div className={`font-black ${insp.queenCellCount > 0 ? 'text-red-600' : 'text-stone-600'}`}>
                      {insp.queenCellCount > 0 ? `${insp.queenCellCount}개 (${insp.queenCellType})` : '없음'}
                    </div>
                  </div>
                </div>

                {/* Actions Taken Pills */}
                {insp.actionsTaken && insp.actionsTaken.length > 0 && (
                  <div className="space-y-1 pt-1">
                    <span className="text-[10px] font-bold text-emerald-800 block">✓ 현장 조치 사항:</span>
                    <div className="flex flex-wrap gap-1">
                      {insp.actionsTaken.map((action, aIdx) => (
                        <span 
                          key={aIdx} 
                          className="text-[10px] bg-emerald-50 text-emerald-900 font-semibold px-2 py-0.5 rounded-md border border-emerald-200"
                        >
                          {action}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Rule Alerts if any */}
                {insp.ruleAlertsTriggered && insp.ruleAlertsTriggered.length > 0 && (
                  <div className="mt-2 bg-red-50 border border-red-200 rounded-lg p-2 text-[11px] text-red-900 font-bold space-y-0.5">
                    {insp.ruleAlertsTriggered.map((alert, rIdx) => (
                      <div key={rIdx} className="flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 text-red-600 shrink-0" />
                        <span>{alert}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Notes */}
                {insp.notes && (
                  <div className="mt-2 pt-1.5 border-t border-stone-200/60 text-[11px] text-stone-600 bg-stone-50 p-2 rounded-lg">
                    <span className="font-bold text-stone-800">📝 메모: </span>
                    <span>{insp.notes}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
