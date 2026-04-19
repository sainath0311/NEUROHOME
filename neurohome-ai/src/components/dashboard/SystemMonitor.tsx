import { motion } from 'motion/react';
import { Thermometer, Droplets, Wind, Activity } from 'lucide-react';
import { RoomStats } from '../../types';
import { AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';

interface SystemMonitorProps {
  stats: RoomStats;
}

const mockHistory = [
  { time: '10:00', temp: 22, hum: 45 },
  { time: '10:10', temp: 23, hum: 46 },
  { time: '10:20', temp: 22.5, hum: 44 },
  { time: '10:30', temp: 24, hum: 48 },
  { time: '10:40', temp: 23.5, hum: 47 },
  { time: '10:50', temp: 23, hum: 45 },
];

export default function SystemMonitor({ stats }: SystemMonitorProps) {
  const data = [
    { name: '12:00', temp: 22, hum: 45 },
    { name: '13:00', temp: 23, hum: 46 },
    { name: '14:00', temp: 23.4, hum: 44 },
    { name: '15:00', temp: stats.temperature || 23.4, hum: stats.humidity || 48 },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-8 h-full">
      <StatCard 
        label="Environment" 
        value={`${stats.temperature || '22.4'}°C`} 
        subValue={`${stats.humidity || '48'}%`}
        subLabel="Humidity"
        history="temp"
      />
      <div className="md:col-span-2 p-3 sm:p-5 bg-[#111111] rounded-2xl sm:rounded-3xl border border-white/5 shadow-lg relative overflow-hidden flex-1 flex flex-col justify-between min-h-[140px] sm:min-h-[220px]">
        <div className="absolute top-0 right-0 p-5 opacity-5 pointer-events-none hidden sm:block">
           <Activity className="w-16 h-16 text-amber-500" />
        </div>
        <div className="text-[8px] sm:text-[9px] uppercase tracking-[0.4em] opacity-30 mb-2 sm:mb-4 font-bold text-amber-500/80">Biological Variance Metrics</div>
        <div className="flex-1 w-full min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="gradient-lux" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <Tooltip 
                contentStyle={{ backgroundColor: '#050505', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '16px', fontSize: '10px' }}
                itemStyle={{ color: '#f59e0b' }}
              />
              <Area 
                type="monotone" 
                dataKey="temp" 
                stroke="#f59e0b" 
                strokeWidth={1}
                fillOpacity={1} 
                fill="url(#gradient-lux)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, subValue, subLabel, history }: { label: string, value: string, subValue: string, subLabel: string, history?: string }) {
  return (
    <div className="bg-[#111111] border border-white/5 rounded-2xl sm:rounded-3xl p-3 sm:p-5 flex flex-col group hover:border-amber-500/20 transition-all duration-700 flex-1 min-h-[120px] sm:min-h-[220px]">
      <div className="flex justify-between items-start mb-2 sm:mb-4">
        <div className="text-[8px] sm:text-[9px] font-bold uppercase tracking-[0.3em] text-prestige-ink/20">{label}</div>
        <Wind className="w-3 h-3 sm:w-4 sm:h-4 text-amber-500/30" />
      </div>
      
      <div className="flex-1">
        <h3 className="text-2xl sm:text-4xl md:text-5xl font-light tracking-tighter text-prestige-ink mb-1 sm:mb-2">{value}</h3>
        <div className="flex items-center gap-2 sm:gap-3">
           <div className="text-sm sm:text-base font-light text-prestige-ink/60">{subValue}</div>
           <span className="text-[7px] sm:text-[8px] uppercase tracking-widest text-prestige-ink/20 font-bold">{subLabel}</span>
        </div>
      </div>

      <div className="mt-2 sm:mt-4 flex items-center gap-2">
         <div className="w-1 sm:w-1.5 h-1 sm:h-1.5 bg-green-500 rounded-full" />
         <span className="text-[7px] sm:text-[9px] uppercase tracking-widest text-white/20 font-bold italic">Normal</span>
      </div>
    </div>
  );
}
