import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Train, Plane, Clock, MapPin, Moon, Snowflake, ArrowRight, ChevronDown, Wind, Mountain, Wallet, BedDouble } from 'lucide-react';

// --- 辅助组件：Canvas 下雪背景 (微调为适合浅色背景) ---
const SnowBackground = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const particles = [];
    const particleCount = 80;

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 2 + 1,
        d: Math.random() * particleCount,
        s: Math.random() * 1 + 0.5 
      });
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      // 使用半透明白色，在深色Header上像雪，在白色背景上几乎不可见（不干扰阅读）
      ctx.fillStyle = "rgba(255, 255, 255, 0.6)";
      ctx.beginPath();
      for (let i = 0; i < particleCount; i++) {
        const p = particles[i];
        ctx.moveTo(p.x, p.y);
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2, true);
      }
      ctx.fill();
      update();
      requestAnimationFrame(draw);
    }

    let angle = 0;
    function update() {
      angle += 0.01;
      for (let i = 0; i < particleCount; i++) {
        const p = particles[i];
        p.y += Math.cos(angle + p.d) + 1 + p.r / 2;
        p.x += Math.sin(angle) * 2;

        if (p.x > width + 5 || p.x < -5 || p.y > height) {
          if (i % 3 > 0) { 
            particles[i] = { x: Math.random() * width, y: -10, r: p.r, d: p.d, s: p.s };
          } else {
            if (Math.sin(angle) > 0) {
              particles[i] = { x: -5, y: Math.random() * height, r: p.r, d: p.d, s: p.s };
            } else {
              particles[i] = { x: width + 5, y: Math.random() * height, r: p.r, d: p.d, s: p.s };
            }
          }
        }
      }
    }

    draw();

    const handleResize = () => {
        if (canvas) {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-0" />;
};

// --- 辅助组件：五维雷达图 (适配浅色背景) ---
const RadarChart = ({ data, size = 120 }) => {
  const center = size / 2;
  const radius = (size / 2) - 20;
  const tags = [
    { key: 'price', label: '性价比', icon: Wallet },
    { key: 'transport', label: '通勤', icon: Train },
    { key: 'snow', label: '雪质', icon: Snowflake },
    { key: 'view', label: '风景', icon: Mountain },
    { key: 'stay', label: '住宿', icon: BedDouble },
  ];
  
  const angleStep = (Math.PI * 2) / tags.length;

  const points = tags.map((tag, i) => {
    const value = data[tag.key] || 0.5;
    const angle = i * angleStep - Math.PI / 2;
    const x = center + radius * value * Math.cos(angle);
    const y = center + radius * value * Math.sin(angle);
    return `${x},${y}`;
  }).join(' ');

  const bgPoints = tags.map((_, i) => {
    const angle = i * angleStep - Math.PI / 2;
    const x = center + radius * Math.cos(angle);
    const y = center + radius * Math.sin(angle);
    return { x, y };
  });

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="overflow-visible">
        {/* Background Webs - Darker strokes for light bg */}
        {[0.25, 0.5, 0.75, 1].map((scale, idx) => (
           <polygon 
             key={idx}
             points={tags.map((_, i) => {
               const angle = i * angleStep - Math.PI / 2;
               const x = center + radius * scale * Math.cos(angle);
               const y = center + radius * scale * Math.sin(angle);
               return `${x},${y}`;
             }).join(' ')}
             fill="none"
             stroke="#94a3b8" 
             strokeWidth="1"
             className="opacity-30"
           />
        ))}
        
        {/* Background Lines */}
        {bgPoints.map((p, i) => (
            <line key={i} x1={center} y1={center} x2={p.x} y2={p.y} stroke="#94a3b8" strokeWidth="1" className="opacity-30" />
        ))}

        {/* Data Polygon */}
        <polygon points={points} fill="rgba(59, 130, 246, 0.2)" stroke="#3b82f6" strokeWidth="2" />
        
        {/* Dots */}
        {tags.map((tag, i) => {
            const value = data[tag.key] || 0.5;
            const angle = i * angleStep - Math.PI / 2;
            const x = center + radius * value * Math.cos(angle);
            const y = center + radius * value * Math.sin(angle);
            return <circle key={i} cx={x} cy={y} r="3" fill="#60a5fa" />
        })}
      </svg>
      
      {/* Labels around */}
      {bgPoints.map((p, i) => {
         const tag = tags[i];
         const isTop = i === 0;
         const isBottom = i === 2 || i === 3;
         const isLeft = i === 4;
         return (
             <div 
                key={i} 
                className="absolute text-[10px] text-slate-500 font-medium flex flex-col items-center justify-center"
                style={{
                    left: p.x,
                    top: p.y,
                    transform: `translate(-50%, -50%) translate(${isLeft ? '-15px' : isTop ? '0' : '15px'}, ${isTop ? '-15px' : isBottom ? '15px' : '0'})`
                }}
             >
                {tag.label}
             </div>
         )
      })}
    </div>
  );
};

// --- 数据 (保持不变) ---
const ORIGIN_COORDS = { x: 560, y: 280 }; 
const MOCK_DATA = [
  {
    id: 1,
    name: "吉林北大湖/松花湖",
    region: "吉林",
    transportType: "train", 
    transportIcon: <Train className="w-4 h-4" />,
    description: "雪质优异，适合进阶。夕发朝至卧铺是性价比之王。",
    priceTravel: 600, 
    priceHotel: 800, 
    pricePass: 1200, 
    durationOneWay: 9, 
    isSleeperFeasible: true, 
    tags: ["硬核必选", "雪质优"],
    coords: { x: 680, y: 200 },
    schedules: { depart: "周五 21:00", arrive: "周六 06:30", returnDepart: "周日 20:30", returnArrive: "周一 07:00" },
    stats: { price: 0.8, transport: 0.7, snow: 0.9, view: 0.7, stay: 0.6 } 
  },
  {
    id: 2,
    name: "崇礼 (万龙/太舞)",
    region: "河北",
    transportType: "high-speed",
    transportIcon: <Train className="w-4 h-4" />,
    description: "距离最近，高铁1小时直达，但周末人多且贵。",
    priceTravel: 300,
    priceHotel: 1500, 
    pricePass: 1600,
    durationOneWay: 1.5,
    isSleeperFeasible: false,
    tags: ["方便快捷", "周末拥挤"],
    coords: { x: 540, y: 260 }, 
    schedules: { depart: "周六 07:00", arrive: "周六 08:30", returnDepart: "周日 16:00", returnArrive: "周日 17:30" },
    stats: { price: 0.4, transport: 1.0, snow: 0.7, view: 0.6, stay: 0.9 }
  },
  {
    id: 3,
    name: "新疆阿勒泰 (将军山)",
    region: "新疆",
    transportType: "plane",
    transportIcon: <Plane className="w-4 h-4" />,
    description: "粉雪天堂，风景绝美。虽然路远但体验无敌。",
    priceTravel: 3500,
    priceHotel: 600, 
    pricePass: 800,
    durationOneWay: 5, 
    isSleeperFeasible: false,
    tags: ["粉雪", "风景绝美"],
    coords: { x: 150, y: 150 }, 
    schedules: { depart: "周五 18:00", arrive: "周六 00:30", returnDepart: "周日 14:00", returnArrive: "周日 20:00" },
    stats: { price: 0.3, transport: 0.3, snow: 1.0, view: 1.0, stay: 0.7 }
  },
  {
    id: 4,
    name: "黑龙江亚布力",
    region: "黑龙江",
    transportType: "train",
    transportIcon: <Train className="w-4 h-4" />,
    description: "三山联网，极具挑战。卧铺时间略长但省钱。",
    priceTravel: 700,
    priceHotel: 600,
    pricePass: 1000,
    durationOneWay: 11,
    isSleeperFeasible: true,
    tags: ["极具挑战", "冷"],
    coords: { x: 720, y: 160 }, 
    schedules: { depart: "周五 19:30", arrive: "周六 07:00", returnDepart: "周日 19:00", returnArrive: "周一 06:30" },
    stats: { price: 0.9, transport: 0.6, snow: 0.8, view: 0.7, stay: 0.5 }
  }
];

const CHINA_MAP_PATH = "M 80 250 Q 120 100 300 120 T 500 100 L 600 50 L 750 80 L 780 250 L 650 350 L 500 400 L 300 350 Z"; 

const SkiTripPlanner = () => {
  const [origin, setOrigin] = useState("北京");
  const [filterSleeper, setFilterSleeper] = useState(false);
  const [sortBy, setSortBy] = useState("recommended");
  const [hoveredResort, setHoveredResort] = useState(null);

  const processedData = useMemo(() => {
    return MOCK_DATA.map(resort => {
      const totalCost = resort.priceTravel + resort.priceHotel + resort.pricePass;
      const efficiencyScore = resort.isSleeperFeasible ? 1.5 : 1.0; 
      return { ...resort, totalCost, efficiencyScore };
    }).filter(item => {
      if (filterSleeper) return item.isSleeperFeasible;
      return true;
    }).sort((a, b) => {
      if (sortBy === 'price') return a.totalCost - b.totalCost;
      if (sortBy === 'time') return a.durationOneWay - b.durationOneWay;
      if (a.isSleeperFeasible && !b.isSleeperFeasible) return -1;
      if (!a.isSleeperFeasible && b.isSleeperFeasible) return 1;
      return a.totalCost - b.totalCost;
    });
  }, [filterSleeper, sortBy]);

  const scrollToCard = (id) => {
    const element = document.getElementById(`card-${id}`);
    if (element) element.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-blue-100 selection:text-blue-900 overflow-x-hidden relative">
      
      {/* 1. Background Effects */}
      <SnowBackground />
      
      {/* 2. Blue Gradient Header (Winter Sky) */}
      <header className="relative pt-6 px-4 md:px-6 min-h-[480px] flex flex-col items-center justify-start z-10 bg-gradient-to-b from-sky-600 to-blue-500 text-white rounded-b-[3rem] shadow-lg mb-12">
        <div className="max-w-6xl w-full z-20">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-2 text-blue-100 text-xs uppercase tracking-[0.2em] font-bold">
                    <Snowflake size={14} />
                    Winter Season 2025
                  </div>
                  <h1 className="text-4xl md:text-5xl font-black tracking-tight drop-shadow-sm">
                    SKI WARRIOR
                  </h1>
                  <p className="text-blue-100 mt-2 text-sm font-medium tracking-wide opacity-90">
                    高效滑雪周末 · 拒绝浪费时间与金钱
                  </p>
                </div>

                <div className="flex items-center bg-white/20 backdrop-blur-md border border-white/30 rounded-full px-4 py-2 shadow-sm hover:bg-white/30 transition-colors">
                    <MapPin className="text-white mr-2" size={16} />
                    <input 
                        type="text" 
                        value={origin}
                        onChange={(e) => setOrigin(e.target.value)}
                        className="bg-transparent outline-none w-24 text-white font-bold text-sm placeholder-blue-200 placeholder:font-normal"
                        placeholder="出发地"
                    />
                </div>
            </div>

            {/* Map Container - Adjusted for blue background */}
            <div className="w-full h-[320px] md:h-[380px] relative">
                <svg className="w-full h-full" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice">
                    {/* Map Outline - White on Blue */}
                    <path d={CHINA_MAP_PATH} fill="rgba(255,255,255,0.1)" stroke="rgba(255,255,255,0.3)" strokeWidth="1.5" />
                    
                    {/* Connections */}
                    {processedData.map(resort => (
                    <g key={`line-${resort.id}`}>
                        <path 
                        d={`M${ORIGIN_COORDS.x},${ORIGIN_COORDS.y} Q${(ORIGIN_COORDS.x + resort.coords.x)/2},${Math.min(ORIGIN_COORDS.y, resort.coords.y) - 80} ${resort.coords.x},${resort.coords.y}`}
                        fill="none"
                        stroke={resort.isSleeperFeasible ? "rgba(255,255,255,0.8)" : "rgba(255,255,255,0.4)"}
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeDasharray={resort.transportType === 'plane' ? "4,4" : "0"}
                        className="drop-shadow-md"
                        >
                            <animate attributeName="stroke-opacity" values="0.4;0.8;0.4" dur="3s" repeatCount="indefinite" />
                        </path>
                    </g>
                    ))}

                    {/* Origin */}
                    <g transform={`translate(${ORIGIN_COORDS.x}, ${ORIGIN_COORDS.y})`}>
                        <circle r="4" fill="white" className="animate-pulse" />
                        <circle r="12" fill="white" opacity="0.3" className="animate-ping" />
                        <text y="20" x="0" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold" className="uppercase drop-shadow">Base</text>
                    </g>

                    {/* Destinations */}
                    {processedData.map(resort => (
                    <g 
                        key={`dot-${resort.id}`} 
                        transform={`translate(${resort.coords.x}, ${resort.coords.y})`}
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredResort(resort.id)}
                        onMouseLeave={() => setHoveredResort(null)}
                        onClick={() => scrollToCard(resort.id)}
                    >
                        <circle r={hoveredResort === resort.id ? 7 : 4} fill="white" className="transition-all duration-300 shadow-sm" />
                        <circle r={hoveredResort === resort.id ? 16 : 8} fill="none" stroke="white" strokeWidth="1.5" opacity="0.6" className="transition-all duration-300" />
                        
                        {/* Hover Card on Map */}
                        <foreignObject x="-75" y="-90" width="150" height="80" className="pointer-events-none overflow-visible">
                             <div className={`flex flex-col items-center transition-all duration-300 transform ${hoveredResort === resort.id ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}>
                                <div className="bg-white text-slate-800 px-3 py-2 rounded-lg shadow-xl text-center min-w-[100px]">
                                    <div className="text-xs font-bold">{resort.name.split(' ')[0]}</div>
                                    <div className="text-blue-600 text-[10px] font-mono mt-1">¥{resort.totalCost} / {resort.durationOneWay}h</div>
                                </div>
                                <div className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[6px] border-t-white"></div>
                             </div>
                        </foreignObject>
                    </g>
                    ))}
                </svg>
            </div>
        </div>
      </header>

      {/* Controls - Floating Bar */}
      <div className="sticky top-4 z-30 max-w-6xl mx-auto px-6 mb-8 -mt-16">
        <div className="bg-white/90 backdrop-blur-lg border border-slate-200 p-3 rounded-2xl shadow-xl flex flex-wrap items-center justify-between gap-4">
            <div className="flex gap-2">
                 <button 
                    onClick={() => setFilterSleeper(!filterSleeper)}
                    className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2 border ${filterSleeper ? 'bg-indigo-600 border-indigo-600 text-white shadow-md' : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'}`}
                >
                    <Moon size={16} />
                    <span>只看卧铺 (省住宿)</span>
                </button>
            </div>
            
            <div className="flex items-center gap-3 px-4">
                 <span className="text-slate-500 text-xs font-bold uppercase">排序方式</span>
                 <div className="relative">
                     <select 
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="bg-transparent text-slate-800 text-sm font-bold outline-none cursor-pointer pr-4 py-1"
                     >
                        <option value="recommended">综合推荐</option>
                        <option value="price">价格最低</option>
                        <option value="time">时间最短</option>
                     </select>
                     <ChevronDown size={14} className="absolute right-0 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"/>
                 </div>
            </div>
        </div>
      </div>

      {/* Cards List - Clean & Bright */}
      <div className="max-w-6xl mx-auto px-6 pb-32 space-y-8 relative z-20">
        {processedData.map((resort) => (
          <div 
            key={resort.id} 
            id={`card-${resort.id}`}
            className={`group relative bg-white border border-slate-100 rounded-3xl overflow-hidden transition-all duration-300 shadow-sm hover:shadow-xl hover:-translate-y-1 ${hoveredResort === resort.id ? 'ring-2 ring-blue-400' : ''}`}
            onMouseEnter={() => setHoveredResort(resort.id)}
            onMouseLeave={() => setHoveredResort(null)}
          >
             {/* Left Colored Accent */}
             <div className={`absolute top-0 left-0 w-1.5 h-full ${resort.isSleeperFeasible ? 'bg-indigo-500' : 'bg-blue-400'}`}></div>

             <div className="flex flex-col lg:flex-row">
                {/* Main Info Section */}
                <div className="p-8 flex-1">
                    <div className="flex items-start justify-between mb-4">
                        <div>
                             <div className="flex items-center gap-3 mb-2">
                                <h2 className="text-2xl font-bold text-slate-900">{resort.name}</h2>
                                <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-slate-100 text-slate-500 border border-slate-200">{resort.region}</span>
                             </div>
                             {resort.isSleeperFeasible && (
                                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-100 text-xs font-bold">
                                    <Moon size={12} /> 
                                    <span>夕发朝至 · 睡一觉就到</span>
                                </div>
                             )}
                        </div>
                        <div className="text-right hidden md:block">
                             <div className="flex items-baseline justify-end gap-0.5 text-slate-900">
                                <span className="text-sm font-bold text-slate-400">¥</span>
                                <span className="text-3xl font-black tracking-tight">{resort.totalCost}</span>
                             </div>
                             <div className="text-xs text-slate-400 font-bold uppercase tracking-wider">周末总预估</div>
                        </div>
                    </div>

                    <p className="text-slate-600 text-sm mb-8 leading-relaxed max-w-xl border-l-2 border-slate-100 pl-4">
                        {resort.description}
                    </p>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-3 gap-4 mb-8 max-w-lg">
                        <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 text-center">
                             <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">交通</div>
                             <div className="text-slate-800 font-bold">¥{resort.priceTravel}</div>
                        </div>
                         <div className={`bg-slate-50 rounded-xl p-3 border border-slate-100 text-center ${resort.isSleeperFeasible ? 'bg-green-50 border-green-100' : ''}`}>
                             <div className={`text-[10px] font-bold uppercase tracking-wider mb-1 ${resort.isSleeperFeasible ? 'text-green-600' : 'text-slate-400'}`}>住宿</div>
                             <div className={`font-bold ${resort.isSleeperFeasible ? 'text-green-700' : 'text-slate-800'}`}>¥{resort.priceHotel}</div>
                        </div>
                         <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 text-center">
                             <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">雪票</div>
                             <div className="text-slate-800 font-bold">¥{resort.pricePass}</div>
                        </div>
                    </div>

                    {/* Timeline Viz */}
                    <div className="pt-6 border-t border-slate-100">
                        <div className="flex items-center justify-between text-[10px] text-slate-400 font-bold mb-3 uppercase tracking-wider">
                             <span>周五晚出发</span>
                             <span>周一早到岗</span>
                        </div>
                        <div className="h-3 bg-slate-100 rounded-full w-full flex overflow-hidden shadow-inner">
                            <div className={`h-full ${resort.isSleeperFeasible ? 'bg-indigo-300' : 'bg-slate-300'}`} style={{width: '20%'}} title="路途" />
                            <div className="h-full bg-blue-500 shadow-sm" style={{width: '60%'}} title="滑雪" />
                            <div className={`h-full ${resort.isSleeperFeasible ? 'bg-indigo-300' : 'bg-slate-300'}`} style={{width: '20%'}} title="路途" />
                        </div>
                        <div className="flex justify-between mt-2">
                             <div className="text-xs font-medium text-slate-500">{resort.schedules.depart} <span className="text-slate-300">|</span> 出发</div>
                             <div className="text-xs font-medium text-slate-500 text-right">到家 <span className="text-slate-300">|</span> {resort.schedules.returnArrive}</div>
                        </div>
                    </div>
                </div>

                {/* Radar Chart Section */}
                <div className="w-full lg:w-64 bg-slate-50/50 flex flex-col items-center justify-center p-6 border-t lg:border-t-0 lg:border-l border-slate-100">
                     <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">各项指标</div>
                     <RadarChart data={resort.stats} />
                     
                     <div className="mt-6 w-full flex flex-wrap gap-2 justify-center">
                        {resort.tags.map(tag => (
                            <span key={tag} className="text-[10px] font-medium bg-white border border-slate-200 text-slate-500 px-2 py-1 rounded-full">
                                #{tag}
                            </span>
                        ))}
                     </div>
                </div>
             </div>
          </div>
        ))}
      </div>
      
      <div className="text-center text-slate-400 text-xs pb-8">
        Ski Weekend Warrior © 2025
      </div>
    </div>
  );
};

export default SkiTripPlanner;