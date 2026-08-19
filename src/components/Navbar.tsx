import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { Apiary, RegionType } from '../types/beekeeping';
import { 
  Sparkles, 
  FileSpreadsheet, 
  Calendar as CalendarIcon, 
  Thermometer, 
  Sun, 
  MapPin, 
  LogIn, 
  LogOut, 
  CheckCircle2, 
  RefreshCw,
  Layers,
  Bug,
  CalendarDays,
  Bot,
  Sliders,
  Award,
  Bell,
  ChevronDown,
  X,
  QrCode,
  Video,
  Scan,
  Compass,
  Search
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface NavbarProps {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  apiary: Apiary;
  onChangeRegion: (region: RegionType) => void;
  user: User | null;
  hasGoogleToken: boolean;
  onLogin: () => void;
  onLogout: () => void;
  isSyncing: boolean;
  onQuickSyncSheets: () => void;
  linkedSheetId: string | null;
  unreadAlertCount?: number;
  onOpenNotificationCenter?: () => void;
  onOpenQRScanner?: () => void;
  onOpenLiveCam?: () => void;
  onOpenSmartLens?: () => void;
  onOpenNectarMap?: () => void;
  onOpenCommandPalette?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  onSelectTab,
  apiary,
  onChangeRegion,
  user,
  hasGoogleToken,
  onLogin,
  onLogout,
  isSyncing,
  onQuickSyncSheets,
  linkedSheetId,
  unreadAlertCount = 0,
  onOpenNotificationCenter,
  onOpenQRScanner,
  onOpenLiveCam,
  onOpenSmartLens,
  onOpenNectarMap,
  onOpenCommandPalette,
}) => {
  const [showRegionModal, setShowRegionModal] = useState(false);

  const regionLabels: Record<RegionType, string> = {
    jeju: '제주 (5월 상순)',
    southern: '남부 (5월 10일)',
    central: '중부 (5월 20일)',
    northern: '중북부 (5월 하순)',
  };

  const navItems = [
    { id: 'dashboard', label: '대시보드', icon: Layers },
    { id: 'colonies', label: '벌통 관리', icon: Sliders },
    { id: 'reverse-calendar', label: 'D-40 육성', icon: CalendarDays },
    { id: 'sensors', label: 'IoT 센서', icon: Thermometer },
    { id: 'rule-diagnostics', label: '룰 진단', icon: Bug },
    { id: 'sheets-db', label: '구글 시트', icon: FileSpreadsheet },
    { id: 'ai-tools', label: 'AI 진단', icon: Bot },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#F8F6F0]/95 backdrop-blur-md text-stone-900 border-b border-[#EFE9DD]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6">
        <div className="flex items-center justify-between h-14 gap-2">
          {/* Left: Brand Logo & Region Pill */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <div 
              onClick={() => onSelectTab('dashboard')}
              className="flex items-center gap-2 cursor-pointer select-none shrink-0"
            >
              <div className="w-8 h-8 rounded-2xl bg-[#FAF1E3] border border-[#F0DCB8] text-[#8C5824] flex items-center justify-center font-black text-sm">
                🐝
              </div>
              <span className="font-extrabold text-sm sm:text-base tracking-tight text-stone-900 truncate">
                스마트 양봉
              </span>
            </div>

            {/* Region Selector Pill */}
            <button
              onClick={() => setShowRegionModal(true)}
              className="flex items-center gap-1 bg-white/80 hover:bg-white text-stone-700 text-xs font-semibold px-2.5 py-1 rounded-xl border border-[#EFE9DD] transition cursor-pointer shrink-0"
            >
              <MapPin className="w-3 h-3 text-[#8C5824]" />
              <span className="truncate max-w-[80px] sm:max-w-none">
                {apiary?.region ? regionLabels[apiary.region] : '남부 (5월 10일)'}
              </span>
              <ChevronDown className="w-3 h-3 text-stone-400" />
            </button>

            {/* Quick Command Palette Button (⌘K) */}
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              onClick={onOpenCommandPalette}
              className="hidden xl:flex items-center gap-2 bg-[#FAF8F5] hover:bg-white text-stone-600 hover:text-stone-900 text-xs font-semibold px-2.5 py-1 rounded-xl border border-[#EFE9DD] transition cursor-pointer shadow-2xs"
              title="빠른 명령 및 검색 (⌘K / Ctrl+K)"
            >
              <Search className="w-3 h-3 text-[#8C5824]" />
              <span>빠른 검색</span>
              <kbd className="text-[10px] font-mono bg-white px-1.5 py-0.2 rounded border border-[#EFE9DD] text-stone-400">
                ⌘K
              </kbd>
            </motion.button>
          </div>

          {/* Desktop Nav Tabs with Emil Kowalski Spring Morphing Pill */}
          <div className="hidden lg:flex items-center gap-1 overflow-x-auto p-1 bg-[#FAF8F5]/80 rounded-2xl border border-[#EFE9DD]/70">
            {navItems.map((item) => {
              const isActive = currentTab === item.id;
              return (
                <motion.button
                  key={item.id}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => onSelectTab(item.id)}
                  className={`relative px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer select-none ${
                    isActive ? 'text-[#8C5824]' : 'text-stone-500 hover:text-stone-800'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="desktopNavActivePill"
                      className="absolute inset-0 bg-white border border-[#EFE9DD] rounded-xl shadow-2xs z-0"
                      transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                    />
                  )}
                  <span className="relative z-1">{item.label}</span>
                </motion.button>
              );
            })}
          </div>

          {/* Right Action Icons: QR Scanner, Google Vision Lens, Radar, Notification & Auth */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {/* Google Maps Nectar Radius Quick Button */}
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              onClick={onOpenNectarMap}
              className="p-2 rounded-xl bg-white/80 hover:bg-white border border-[#EFE9DD] text-stone-700 transition cursor-pointer hidden md:flex items-center gap-1 text-xs font-bold shadow-2xs"
              title="밀원 비행 반경 맵"
            >
              <Compass className="w-3.5 h-3.5 text-[#8C5824]" />
              <span className="text-[11px]">밀원지도</span>
            </motion.button>

            {/* Google Lens Smart Vision Lens Quick Button */}
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              onClick={onOpenSmartLens}
              className="p-2 rounded-xl bg-white/80 hover:bg-white border border-[#EFE9DD] text-stone-700 transition cursor-pointer hidden sm:flex items-center gap-1 text-xs font-bold shadow-2xs"
              title="스마트 비 렌즈 (AI 소비 분석)"
            >
              <Scan className="w-3.5 h-3.5 text-[#8C5824]" />
              <span className="text-[11px]">AI 렌즈</span>
            </motion.button>

            {/* Live Cam Quick Button */}
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              onClick={onOpenLiveCam}
              className="p-2 rounded-xl bg-white/80 hover:bg-white border border-[#EFE9DD] text-stone-700 transition cursor-pointer hidden sm:flex items-center gap-1 text-xs font-bold shadow-2xs"
              title="실시간 벌통 라이브 캠"
            >
              <Video className="w-3.5 h-3.5 text-red-500 animate-pulse" />
              <span className="text-[11px]">라이브 캠</span>
            </motion.button>

            {/* QR Scanner Icon Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.93 }}
              onClick={onOpenQRScanner}
              className="relative p-2 rounded-xl bg-[#FAF1E3] hover:bg-[#F3E6D0] border border-[#F0DCB8] text-[#8C5824] transition cursor-pointer shadow-2xs"
              title="벌통 QR 코드 스캔"
            >
              <QrCode className="w-4 h-4" />
            </motion.button>

            {/* Notification Bell */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.93 }}
              onClick={onOpenNotificationCenter}
              className="relative p-2 rounded-xl bg-white/80 hover:bg-white border border-[#EFE9DD] text-stone-700 transition cursor-pointer shadow-2xs"
              title="알림 센터"
            >
              <Bell className="w-4 h-4 text-stone-600" />
              {unreadAlertCount > 0 && (
                <motion.span 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                  className="absolute -top-1 -right-1 bg-[#8C5824] text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow-xs"
                >
                  {unreadAlertCount}
                </motion.span>
              )}
            </motion.button>

            {/* Google Auth Status */}
            {hasGoogleToken ? (
              <button
                onClick={onLogout}
                className="flex items-center gap-1 bg-white/80 hover:bg-white text-stone-600 text-xs font-semibold px-2.5 py-1.5 rounded-xl border border-[#EFE9DD] transition cursor-pointer"
                title="로그아웃"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">로그아웃</span>
              </button>
            ) : (
              <button
                onClick={onLogin}
                className="flex items-center gap-1 bg-[#FAF1E3] hover:bg-[#F3E6D0] text-[#8C5824] text-xs font-bold px-3 py-1.5 rounded-xl border border-[#F0DCB8] transition cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">구글 로그인</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Region Change Modal */}
      <AnimatePresence>
        {showRegionModal && (
          <div className="fixed inset-0 z-50 bg-black/30 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="bg-white/95 backdrop-blur-md rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-xl border border-[#EFE9DD]"
            >
              <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                <h3 className="font-black text-stone-900 text-base">봉장 권역 선택</h3>
                <button
                  onClick={() => setShowRegionModal(false)}
                  className="w-7 h-7 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-600 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2 text-xs">
                {(Object.entries(regionLabels) as [RegionType, string][]).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => {
                      onChangeRegion(key);
                      setShowRegionModal(false);
                    }}
                    className={`w-full p-3 rounded-2xl border text-left font-semibold transition cursor-pointer ${
                      apiary?.region === key
                        ? 'bg-[#FAF1E3] border-[#F0DCB8] text-[#8C5824]'
                        : 'bg-[#FAF8F5] border-[#EFE9DD] text-stone-700 hover:bg-white'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
};
