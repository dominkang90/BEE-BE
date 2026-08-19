import React from 'react';
import { 
  Home, 
  LayoutGrid, 
  Crown, 
  Thermometer, 
  Settings 
} from 'lucide-react';
import { motion } from 'motion/react';

interface MobileBottomNavProps {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  onOpenQuickInspection: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentTab,
  onSelectTab,
}) => {
  const navItems = [
    { 
      id: 'dashboard', 
      aliases: ['dashboard'], 
      label: '대시보드', 
      icon: Home 
    },
    { 
      id: 'colonies', 
      aliases: ['colonies'], 
      label: '벌통', 
      icon: LayoutGrid 
    },
    { 
      id: 'calendar', 
      aliases: ['reverse-calendar', 'calendar'], 
      label: '육성', 
      icon: Crown 
    },
    { 
      id: 'sensors', 
      aliases: ['sensors', 'iot'], 
      label: '센서', 
      icon: Thermometer 
    },
    { 
      id: 'settings', 
      aliases: ['sheets-db', 'sheets-sync', 'rule-diagnostics', 'rules', 'ai-tools', 'ai-lab', 'settings'], 
      label: '설정', 
      icon: Settings 
    },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-[#F8F6F0]/95 backdrop-blur-md border-t border-[#EFE9DD] pb-safe">
      <div className="max-w-md mx-auto grid grid-cols-5 items-center h-16 px-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = item.aliases.includes(currentTab);
          
          return (
            <motion.button
              key={item.id}
              whileTap={{ scale: 0.9 }}
              onClick={() => onSelectTab(item.id)}
              className="relative flex flex-col items-center justify-center h-12 rounded-2xl transition cursor-pointer select-none"
              title={item.label}
            >
              {isActive && (
                <motion.div
                  layoutId="mobileNavActivePill"
                  className="absolute inset-0 bg-[#FAF1E3] border border-[#F0DCB8] rounded-2xl z-0 shadow-2xs"
                  transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                />
              )}
              <span className="relative z-1 flex flex-col items-center">
                <Icon className={`w-4 h-4 transition-colors ${isActive ? 'text-[#8C5824] stroke-[2.4]' : 'text-stone-400 stroke-[1.8]'}`} />
                <span className={`text-[10px] mt-0.5 tracking-tight transition-colors ${isActive ? 'text-[#8C5824] font-black' : 'text-stone-400 font-medium'}`}>
                  {item.label}
                </span>
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};
