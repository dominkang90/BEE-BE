import React from 'react';
import { ChevronDown, LucideIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface ExpandableCardBarProps {
  id: string;
  isOpen: boolean;
  onToggle: () => void;
  icon: LucideIcon;
  iconBgColor?: string;
  iconTextColor?: string;
  title: string;
  badge?: React.ReactNode;
  summaryText: React.ReactNode;
  children: React.ReactNode;
  headerRightContent?: React.ReactNode;
}

export const ExpandableCardBar: React.FC<ExpandableCardBarProps> = ({
  id,
  isOpen,
  onToggle,
  icon: Icon,
  iconBgColor = 'bg-[#FAF1E3]',
  iconTextColor = 'text-amber-900',
  title,
  badge,
  summaryText,
  children,
  headerRightContent,
}) => {
  return (
    <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#EFE9DD] shadow-2xs overflow-hidden transition-all duration-200 hover:border-amber-300/80">
      {/* 1-Line Compact Clickable Header Bar */}
      <button
        type="button"
        onClick={onToggle}
        className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer transition-colors hover:bg-[#FAF8F5]/80 active:bg-[#F5F2EB]"
        aria-expanded={isOpen}
      >
        {/* Left: Icon & Titles & Summary preview */}
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className={`w-9 h-9 rounded-2xl ${iconBgColor} ${iconTextColor} border border-[#F0DCB8]/50 flex items-center justify-center shrink-0 shadow-2xs`}>
            <Icon className="w-4 h-4" />
          </div>

          <div className="min-w-0 flex-1 flex flex-col sm:flex-row sm:items-center sm:gap-3">
            <div className="flex items-center gap-2 shrink-0">
              <span className="font-extrabold text-xs sm:text-sm text-stone-900 tracking-tight">
                {title}
              </span>
              {badge}
            </div>

            {/* Summary text pill / one-line preview */}
            <div className="text-stone-500 text-xs truncate font-medium mt-0.5 sm:mt-0">
              {summaryText}
            </div>
          </div>
        </div>

        {/* Right: Custom right status + Rotating Chevron */}
        <div className="flex items-center gap-2.5 shrink-0">
          {headerRightContent}
          <div className={`w-7 h-7 rounded-full bg-[#FAF8F5] border border-stone-200/80 flex items-center justify-center text-stone-500 transition-transform duration-300 ${
            isOpen ? 'rotate-180 bg-[#FAF1E3] text-amber-900 border-[#F0DCB8]' : ''
          }`}>
            <ChevronDown className="w-4 h-4" />
          </div>
        </div>
      </button>

      {/* Expanded Animated Body */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key={`expanded-content-${id}`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ 
              height: 'auto', 
              opacity: 1,
              transition: {
                height: { duration: 0.28, ease: [0.04, 0.62, 0.23, 0.98] },
                opacity: { duration: 0.2, delay: 0.05 }
              }
            }}
            exit={{ 
              height: 0, 
              opacity: 0,
              transition: {
                height: { duration: 0.2, ease: [0.04, 0.62, 0.23, 0.98] },
                opacity: { duration: 0.15 }
              }
            }}
            className="overflow-hidden"
          >
            <div className="p-4 sm:p-6 border-t border-[#EFE9DD] bg-[#FAF8F5]/30">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
