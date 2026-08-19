import React, { useState } from 'react';
import { Colony } from '../types/beekeeping';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar, ShieldCheck, AlertCircle, AlertTriangle, Layers, HeartPulse } from 'lucide-react';

interface HiveVisualIconCardProps {
  colony: Colony;
  onClick: () => void;
  isSelected?: boolean;
  lastInspectionDate?: string;
  compact?: boolean;
}

export const HiveVisualIconCard: React.FC<HiveVisualIconCardProps> = ({
  colony,
  onClick,
  isSelected = false,
  lastInspectionDate,
  compact = false,
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const isSuper = colony.boxType.includes('계상');
  const isTriple = colony.boxType.includes('3단');
  const isSwarm = colony.healthStatus === '분봉열발생';
  const isQueenless = colony.healthStatus === '여왕망실' || colony.queenStatus === '망실의심';

  // Dynamic badge and style state
  let badgeLabel: string | null = null;
  let badgeClasses = 'bg-[#FAF1E3] text-[#8C5824] border border-[#F0DCB8]';
  let cardBorder = isSelected 
    ? 'border-[#8C5824] ring-2 ring-[#8C5824]/20 shadow-[0_6px_20px_rgba(140,88,36,0.14)]' 
    : 'border-[#EFE9DD] hover:border-[#DECDB8] shadow-[0_2px_10px_rgba(0,0,0,0.03)]';

  // Status color for tooltip
  let statusBadgeColor = 'bg-emerald-50 text-emerald-800 border-emerald-200';
  let StatusIcon = ShieldCheck;

  if (isSwarm) {
    badgeLabel = '주의 !';
    badgeClasses = 'bg-[#FAF1E3] text-[#8C5824] border border-[#F0DCB8] font-black';
    statusBadgeColor = 'bg-amber-50 text-amber-900 border-amber-200';
    StatusIcon = AlertTriangle;
  } else if (isQueenless) {
    badgeLabel = '무왕군';
    badgeClasses = 'bg-stone-100 text-stone-700 border border-stone-200 font-bold';
    statusBadgeColor = 'bg-purple-50 text-purple-900 border-purple-200';
    StatusIcon = AlertCircle;
  } else if (isTriple) {
    badgeLabel = '3단';
    badgeClasses = 'bg-[#FAF1E3] text-[#8C5824] border border-[#F0DCB8] font-bold';
  } else if (isSuper) {
    badgeLabel = '2단';
    badgeClasses = 'bg-[#FAF1E3] text-[#8C5824] border border-[#F0DCB8] font-bold';
  }

  const effectiveLastDate = lastInspectionDate || colony.updatedAt || '최근 기록 없음';

  return (
    <div 
      className="relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <motion.button
        type="button"
        layout
        whileHover={{ 
          scale: 1.04, 
          y: -3,
          transition: { type: 'spring', stiffness: 400, damping: 20 } 
        }}
        whileTap={{ scale: 0.95 }}
        animate={isSelected ? { scale: 1.03 } : { scale: 1 }}
        transition={{ type: 'spring', stiffness: 350, damping: 25 }}
        onClick={onClick}
        className={`relative w-full text-left rounded-2xl p-3 cursor-pointer select-none transition-colors duration-200 flex flex-col justify-between min-h-[96px] bg-white/80 hover:bg-white/95 backdrop-blur-md border ${cardBorder}`}
      >
        {/* Frosted glass inner glare effect */}
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-b from-white/40 to-transparent pointer-events-none" />

        {/* Top Status Pill */}
        {badgeLabel && (
          <span
            className={`absolute -top-1.5 -right-1 px-1.5 py-0.5 rounded-lg text-[9px] shadow-2xs z-10 ${badgeClasses}`}
          >
            {badgeLabel}
          </span>
        )}

        {/* Header: Box Icon + Colony Number */}
        <div className="flex items-center justify-between gap-1 mb-1.5 relative z-1">
          <div className="flex items-center gap-1.5">
            {/* Detailed Frosted Hive Visual Graphic */}
            <div className="flex flex-col items-center shrink-0">
              {/* Hive Lid Roof */}
              <div className="w-5 h-1 bg-stone-700 rounded-xs shadow-2xs" />
              
              {/* Third Tier if applicable */}
              {isTriple && (
                <div className="w-4 h-1.5 bg-[#FAF1E3] border border-[#F0DCB8] rounded-xs mt-0.5" />
              )}
              
              {/* Super Tier (2nd box) if applicable */}
              {(isSuper || isTriple) && (
                <div className="w-4 h-2 bg-[#FAF1E3] border border-[#F0DCB8] rounded-xs mt-0.5 flex items-center justify-center">
                  <span className="w-2 h-0.5 bg-[#8C5824]/40 rounded-full" />
                </div>
              )}
              
              {/* Brood Chamber (Base box) */}
              <div className="w-4 h-2.5 bg-[#EADBCA] border border-[#DECDB8] rounded-xs mt-0.5 flex items-center justify-center">
                <span className="w-2 h-0.5 bg-stone-800 rounded-full" />
              </div>

              {/* Bottom Landing Board */}
              <div className="w-5 h-0.5 bg-stone-500 rounded-full mt-0.5" />
            </div>

            <div className="space-y-0.5">
              <span className="font-black text-xs text-stone-900 block leading-tight">
                {colony.colonyNumber}번
              </span>
              <span className="text-[9px] text-stone-400 font-medium block">
                {colony.boxType.split('(')[0]}
              </span>
            </div>
          </div>
        </div>

        {/* Body Frame Metrics */}
        <div className="space-y-0.5 text-[10px] text-stone-500 font-medium relative z-1 tabular-nums">
          <div className="flex items-center justify-between">
            <span>착봉</span>
            <span className="font-extrabold text-stone-800 tabular-nums">{colony.beeFrames}매</span>
          </div>
          <div className="flex items-center justify-between">
            <span>봉개</span>
            <span className="font-extrabold text-stone-800 tabular-nums">{colony.broodFrames}장</span>
          </div>
        </div>
      </motion.button>

      {/* Floating Frosted Glass Hover Tooltip Card */}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.95 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="absolute left-1/2 -translate-x-1/2 -top-2.5 -translate-y-full z-40 pointer-events-none w-48 p-2.5 rounded-2xl bg-white/95 backdrop-blur-md border border-[#EFE9DD] shadow-[0_10px_30px_rgba(0,0,0,0.12)] space-y-2 text-xs"
          >
            {/* Header: Hive Number + Type */}
            <div className="flex items-center justify-between border-b border-stone-100/80 pb-1.5">
              <span className="font-black text-stone-900 text-[11px]">
                {colony.colonyNumber}번 벌통
              </span>
              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-[#FAF1E3] text-[#8C5824] border border-[#F0DCB8]/80">
                {colony.boxType.split('(')[0]}
              </span>
            </div>

            {/* Health Status */}
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-stone-400 font-medium flex items-center gap-1">
                <HeartPulse className="w-3 h-3 text-[#8C5824]" />
                건강 상태
              </span>
              <span className={`font-black px-1.5 py-0.5 rounded-md border text-[9px] ${statusBadgeColor}`}>
                {colony.healthStatus}
              </span>
            </div>

            {/* Last Inspection Date */}
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-stone-400 font-medium flex items-center gap-1">
                <Calendar className="w-3 h-3 text-stone-400" />
                마지막 내검
              </span>
              <span className="font-bold text-stone-700">
                {effectiveLastDate}
              </span>
            </div>

            {/* Queen & Colony Brief */}
            <div className="flex items-center justify-between text-[9px] border-t border-stone-100/80 pt-1 text-stone-500 font-medium">
              <span>여왕: {colony.queenStatus}</span>
              <span>착봉 {colony.beeFrames}매</span>
            </div>

            {/* Downward Arrow Pointer */}
            <div className="w-2.5 h-2.5 bg-white/95 border-r border-b border-[#EFE9DD] rotate-45 absolute -bottom-1.5 left-1/2 -translate-x-1/2" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
