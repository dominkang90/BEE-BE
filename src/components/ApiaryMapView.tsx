import React, { useState, useMemo } from 'react';
import { Apiary, Colony, InspectionRecord } from '../types/beekeeping';
import { HiveVisualIconCard } from './HiveVisualIconCard';
import { 
  TreePine,
  Sun,
  Flower2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ApiaryMapViewProps {
  apiary: Apiary;
  colonies: Colony[];
  inspections?: InspectionRecord[];
  selectedColonyNumber?: number | null;
  onSelectColony?: (colony: Colony) => void;
  onOpenInspectionModal?: (colonyNumber: number) => void;
  onNavigateTab?: (tab: string) => void;
}

type MapFilterMode = 'ALL' | 'SUPER' | 'ALERT';

export const ApiaryMapView: React.FC<ApiaryMapViewProps> = ({
  apiary,
  colonies,
  inspections = [],
  selectedColonyNumber = null,
  onSelectColony,
  onOpenInspectionModal,
  onNavigateTab,
}) => {
  const [filterMode, setFilterMode] = useState<MapFilterMode>('ALL');

  // Map latest inspection date per colony number
  const latestInspectionMap = useMemo(() => {
    const map = new Map<number, string>();
    inspections.forEach((ins) => {
      const existing = map.get(ins.colonyNumber);
      if (!existing || new Date(ins.date).getTime() > new Date(existing).getTime()) {
        map.set(ins.colonyNumber, ins.date);
      }
    });
    return map;
  }, [inspections]);

  // Filtered Colonies for Highlighting
  const filteredColonies = useMemo(() => {
    return colonies.filter((c) => {
      if (filterMode === 'ALL') return true;
      if (filterMode === 'SUPER') return c.boxType.includes('계상');
      if (filterMode === 'ALERT') {
        return (
          c.healthStatus === '여왕망실' ||
          c.healthStatus === '분봉열발생' ||
          c.queenStatus === '망실의심' ||
          c.queenCellCount > 0
        );
      }
      return true;
    });
  }, [colonies, filterMode]);

  return (
    <div className="space-y-3">
      {/* Terrain Orientation Header */}
      <div className="flex items-center justify-between text-[11px] text-stone-500 border-b border-[#EFE9DD] pb-2">
        <div className="flex items-center gap-1.5 text-stone-700 font-semibold">
          <TreePine className="w-3.5 h-3.5 text-emerald-600" />
          <span>북쪽 방풍림</span>
        </div>
        <div className="flex items-center gap-1 bg-[#FAF1E3]/90 backdrop-blur-xs text-[#8C5824] font-bold px-2 py-0.5 rounded-md text-[10px] border border-[#F0DCB8]/80">
          <Sun className="w-3 h-3 text-[#8C5824]" />
          <span>남향 소문 배치</span>
        </div>
        <div className="flex items-center gap-1.5 text-stone-700 font-semibold">
          <Flower2 className="w-3.5 h-3.5 text-pink-500" />
          <span>아까시 밀원지</span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto pb-1 text-xs scrollbar-none">
        {[
          { id: 'ALL' as const, label: `전체 (${colonies.length})` },
          { id: 'SUPER' as const, label: '계상 채밀군' },
          { id: 'ALERT' as const, label: '주의/분봉열' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilterMode(tab.id)}
            className={`px-3 py-1 rounded-xl font-semibold transition cursor-pointer select-none ${
              filterMode === tab.id
                ? 'bg-[#FAF1E3] text-[#8C5824] border border-[#F0DCB8]'
                : 'bg-[#FAF8F5]/80 backdrop-blur-xs text-stone-500 border border-[#EFE9DD] hover:bg-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Hive Grid Canvas with Responsive Scale Layout */}
      <motion.div 
        layout
        className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2.5 pt-1"
      >
        <AnimatePresence>
          {filteredColonies.map((colony) => {
            const isSelected = selectedColonyNumber === colony.colonyNumber;
            const lastDate = latestInspectionMap.get(colony.colonyNumber) || colony.updatedAt;
            return (
              <motion.div
                key={colony.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.2 }}
              >
                <HiveVisualIconCard
                  colony={colony}
                  isSelected={isSelected}
                  lastInspectionDate={lastDate}
                  onClick={() => onSelectColony?.(colony)}
                />
              </motion.div>
            );
          })}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};
