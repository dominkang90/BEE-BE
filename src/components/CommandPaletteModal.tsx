import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  LayoutGrid, 
  Home, 
  Crown, 
  Thermometer, 
  Settings, 
  Sliders, 
  QrCode, 
  Video, 
  Scan, 
  Compass, 
  Bell, 
  ArrowRight, 
  FileSpreadsheet,
  Layers,
  Sparkles,
  Command,
  CornerDownLeft
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Colony, ReverseCalendarTask } from '../types/beekeeping';

interface CommandPaletteModalProps {
  isOpen: boolean;
  onClose: () => void;
  colonies: Colony[];
  tasks: ReverseCalendarTask[];
  onSelectTab: (tab: string) => void;
  onOpenInspectionModal: (colonyNumber?: number) => void;
  onOpenQRScanner: () => void;
  onOpenLiveCam: (colonyNumber?: number) => void;
  onOpenSmartLens: () => void;
  onOpenNectarMap: () => void;
  onOpenNotificationCenter: () => void;
}

interface CommandItem {
  id: string;
  category: '메뉴 이동' | '빠른 액션' | '벌통 바로가기' | 'D-40 작업';
  title: string;
  subtitle?: string;
  icon: React.ElementType;
  shortcut?: string;
  action: () => void;
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  isOpen,
  onClose,
  colonies,
  tasks,
  onSelectTab,
  onOpenInspectionModal,
  onOpenQRScanner,
  onOpenLiveCam,
  onOpenSmartLens,
  onOpenNectarMap,
  onOpenNotificationCenter,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setSearchQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Build command items list
  const allCommands: CommandItem[] = [
    // Fast Actions
    {
      id: 'act-inspect',
      category: '빠른 액션',
      title: '현장 3-Tap 간편 내검 기록',
      subtitle: '음성 인식 및 농진청 표준 스키마 자동 매핑',
      icon: Sliders,
      shortcut: 'N',
      action: () => {
        onClose();
        onOpenInspectionModal();
      },
    },
    {
      id: 'act-qr',
      category: '빠른 액션',
      title: '벌통 QR 코드 스캐너',
      subtitle: '현장 벌통 전면 라벨 스캔 및 즉시 상태 조회',
      icon: QrCode,
      shortcut: 'Q',
      action: () => {
        onClose();
        onOpenQRScanner();
      },
    },
    {
      id: 'act-cam',
      category: '빠른 액션',
      title: '실시간 벌통 라이브 캠 (소문/내부 2CH)',
      subtitle: 'AI 비행 분석, 말벌 탐지 및 진동 주파수 모니터링',
      icon: Video,
      shortcut: 'C',
      action: () => {
        onClose();
        onOpenLiveCam(1);
      },
    },
    {
      id: 'act-lens',
      category: '빠른 액션',
      title: 'Google Lens 스타일 AI 스마트 비 렌즈',
      subtitle: '소비 사진 분석 (여왕벌/봉판밀도/응애/왕대 진단)',
      icon: Scan,
      shortcut: 'L',
      action: () => {
        onClose();
        onOpenSmartLens();
      },
    },
    {
      id: 'act-map',
      category: '빠른 액션',
      title: '밀원 비행 반경 레이더 맵',
      subtitle: '2km 최적 채밀권 및 4대 밀원수 개화기 확인',
      icon: Compass,
      shortcut: 'M',
      action: () => {
        onClose();
        onOpenNectarMap();
      },
    },
    {
      id: 'act-notif',
      category: '빠른 액션',
      title: '통합 알림 센터 열기',
      subtitle: '분봉열, 여왕망실 및 긴급 작업 알림 목록',
      icon: Bell,
      action: () => {
        onClose();
        onOpenNotificationCenter();
      },
    },

    // Navigation Menus
    {
      id: 'nav-dashboard',
      category: '메뉴 이동',
      title: '대시보드 종합 상황판',
      subtitle: '봉장 맵, 센서 데이터, 세력 통계 한눈에 보기',
      icon: Home,
      shortcut: '1',
      action: () => {
        onClose();
        onSelectTab('dashboard');
      },
    },
    {
      id: 'nav-colonies',
      category: '메뉴 이동',
      title: '벌통 상세 목록 및 내검 이력',
      subtitle: '개별 벌통 소비 구성 및 여왕벌 계통 관리',
      icon: LayoutGrid,
      shortcut: '2',
      action: () => {
        onClose();
        onSelectTab('colonies');
      },
    },
    {
      id: 'nav-calendar',
      category: '메뉴 이동',
      title: 'D-40 육성 역산 캘린더',
      subtitle: '아까시 개화기 맞춤 강군 육성 및 채밀 스케줄',
      icon: Crown,
      shortcut: '3',
      action: () => {
        onClose();
        onSelectTab('reverse-calendar');
      },
    },
    {
      id: 'nav-sensors',
      category: '메뉴 이동',
      title: 'IoT 온습도 및 무게 센서',
      subtitle: '벌통 내부 미기후 실시간 원격 모니터링',
      icon: Thermometer,
      shortcut: '4',
      action: () => {
        onClose();
        onSelectTab('sensors');
      },
    },
    {
      id: 'nav-sheets',
      category: '메뉴 이동',
      title: 'Google Sheets DB 및 시스템 설정',
      subtitle: '스프레드시트 2-way 동기화 및 진단 룰 엔진',
      icon: FileSpreadsheet,
      shortcut: '5',
      action: () => {
        onClose();
        onSelectTab('sheets-db');
      },
    },

    // Colonies Quick Jump
    ...colonies.map((c) => ({
      id: `colony-${c.id}`,
      category: '벌통 바로가기' as const,
      title: `${c.colonyNumber}번 벌통 (${c.boxType.split('(')[0]})`,
      subtitle: `착봉 ${c.beeFrames}매 · 상태: ${c.healthStatus} · 여왕: ${c.queenStatus}`,
      icon: Layers,
      action: () => {
        onClose();
        onSelectTab('colonies');
      },
    })),

    // Incomplete Tasks
    ...tasks
      .filter((t) => !t.isCompleted)
      .slice(0, 4)
      .map((t) => ({
        id: `task-${t.id}`,
        category: 'D-40 작업' as const,
        title: `D-40: ${t.title}`,
        subtitle: `예정일: ${t.targetDate} · ${t.description.slice(0, 40)}...`,
        icon: Sparkles,
        action: () => {
          onClose();
          onSelectTab('reverse-calendar');
        },
      })),
  ];

  // Filter commands by query
  const filteredCommands = allCommands.filter((cmd) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      cmd.title.toLowerCase().includes(q) ||
      cmd.subtitle?.toLowerCase().includes(q) ||
      cmd.category.toLowerCase().includes(q)
    );
  });

  // Handle keyboard navigation inside command palette
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, filteredCommands.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filteredCommands.length) % Math.max(1, filteredCommands.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredCommands[selectedIndex]) {
        filteredCommands[selectedIndex].action();
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  // Group commands by category for display
  const groupedCategories = Array.from(new Set(filteredCommands.map((c) => c.category)));

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-start justify-center p-3 sm:p-6 pt-[12vh] sm:pt-[15vh]"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="커맨드 팔레트"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ type: 'spring', stiffness: 500, damping: 35 }}
            className="bg-white/95 backdrop-blur-md rounded-3xl max-w-xl w-full shadow-2xl border border-[#EFE9DD] overflow-hidden flex flex-col max-h-[70vh]"
            onClick={(e) => e.stopPropagation()}
          >
        {/* Search Input Bar */}
        <div className="p-3.5 sm:p-4 border-b border-[#EFE9DD] flex items-center gap-3 bg-[#FAF8F5]">
          <Search className="w-5 h-5 text-[#8C5824] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="작업, 벌통 번호, 기능 검색... (예: 내검, 3번통, QR, 렌즈)"
            className="w-full bg-transparent text-sm sm:text-base font-semibold text-stone-900 placeholder:text-stone-400 focus:outline-none"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="text-xs text-stone-400 hover:text-stone-600 px-1.5 py-0.5 rounded-lg bg-stone-100 cursor-pointer"
            >
              지우기
            </button>
          )}
          <div className="hidden sm:flex items-center gap-1 text-[10px] text-stone-400 bg-white px-2 py-1 rounded-lg border border-[#EFE9DD] font-mono shrink-0">
            <span>ESC로 닫기</span>
          </div>
        </div>

        {/* Command List */}
        <div ref={listRef} className="flex-1 overflow-y-auto p-2 space-y-3">
          {filteredCommands.length === 0 ? (
            <div className="py-12 text-center text-stone-400 text-xs space-y-1">
              <p className="font-semibold text-stone-600">일치하는 항목이 없습니다.</p>
              <p>'내검', 'QR', '카메라', '벌통', '캘린더' 등을 입력해보세요.</p>
            </div>
          ) : (
            groupedCategories.map((category) => {
              const categoryItems = filteredCommands.filter((c) => c.category === category);
              return (
                <div key={category} className="space-y-1">
                  <div className="px-3 py-1 text-[10px] font-black text-stone-400 uppercase tracking-wider">
                    {category}
                  </div>
                  <div className="space-y-0.5">
                    {categoryItems.map((item) => {
                      const globalIndex = filteredCommands.indexOf(item);
                      const isSelected = globalIndex === selectedIndex;
                      const Icon = item.icon;

                      return (
                        <div
                          key={item.id}
                          onClick={item.action}
                          onMouseEnter={() => setSelectedIndex(globalIndex)}
                          className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-2xl cursor-pointer transition select-none ${
                            isSelected
                              ? 'bg-[#FAF1E3] text-[#8C5824] border border-[#F0DCB8]'
                              : 'text-stone-800 hover:bg-stone-50 border border-transparent'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                              isSelected ? 'bg-white text-[#8C5824] shadow-2xs' : 'bg-[#FAF8F5] text-stone-600'
                            }`}>
                              <Icon className="w-4 h-4" />
                            </div>
                            <div className="truncate">
                              <div className="text-xs sm:text-sm font-bold truncate">
                                {item.title}
                              </div>
                              {item.subtitle && (
                                <div className="text-[11px] text-stone-500 truncate font-medium">
                                  {item.subtitle}
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {item.shortcut && (
                              <kbd className={`hidden sm:inline-block px-2 py-0.5 text-[10px] font-mono rounded-md border ${
                                isSelected ? 'bg-white/80 border-[#F0DCB8] text-[#8C5824]' : 'bg-stone-100 border-stone-200 text-stone-500'
                              }`}>
                                {item.shortcut}
                              </kbd>
                            )}
                            {isSelected && (
                              <CornerDownLeft className="w-3.5 h-3.5 text-[#8C5824]" />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Navigation Hints */}
        <div className="p-2.5 px-4 bg-[#FAF8F5] border-t border-[#EFE9DD] flex items-center justify-between text-[11px] text-stone-500 font-medium">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-white border border-[#EFE9DD] rounded text-[10px] font-mono">↑</kbd>
              <kbd className="px-1.5 py-0.5 bg-white border border-[#EFE9DD] rounded text-[10px] font-mono">↓</kbd>
              이동
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-white border border-[#EFE9DD] rounded text-[10px] font-mono">↵</kbd>
              선택
            </span>
          </div>
          <div className="flex items-center gap-1 text-[10px] text-stone-400">
            <span>단축키: </span>
            <kbd className="px-1.5 py-0.5 bg-white border border-[#EFE9DD] rounded font-mono">⌘K</kbd>
          </div>
        </div>
      </motion.div>
    </motion.div>
    )}
    </AnimatePresence>
  );
};
