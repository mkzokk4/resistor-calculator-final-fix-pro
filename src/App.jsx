import React, { useState, useEffect, useRef } from 'react';
import { 
  Calculator, Cpu, Zap, Settings2, Sparkles, Loader2, Bot, 
  Moon, Sun, Info, X, ExternalLink, RefreshCw, Lightbulb, 
  Network, Layers, Plus, Trash2, MessageCircle, Send
} from 'lucide-react';

// --- Constants & Data ---
const COLORS = [
  { id: 'black', name: 'အနက် (Black)', color: '#000000', digit: 0, multiplier: 1, textClass: 'text-white' },
  { id: 'brown', name: 'အညို (Brown)', color: '#8B4513', digit: 1, multiplier: 10, tolerance: 1, tempCoeff: 100, textClass: 'text-white' },
  { id: 'red', name: 'အနီ (Red)', color: '#FF0000', digit: 2, multiplier: 100, tolerance: 2, tempCoeff: 50, textClass: 'text-white' },
  { id: 'orange', name: 'လိမ္မော် (Orange)', color: '#FFA500', digit: 3, multiplier: 1000, tempCoeff: 15, textClass: 'text-black' },
  { id: 'yellow', name: 'အဝါ (Yellow)', color: '#FFFF00', digit: 4, multiplier: 10000, tempCoeff: 25, textClass: 'text-black' },
  { id: 'green', name: 'အစိမ်း (Green)', color: '#008000', digit: 5, multiplier: 100000, tolerance: 0.5, textClass: 'text-white' },
  { id: 'blue', name: 'အပြာ (Blue)', color: '#0000FF', digit: 6, multiplier: 1000000, tolerance: 0.25, tempCoeff: 10, textClass: 'text-white' },
  { id: 'violet', name: 'ခရမ်း (Violet)', color: '#EE82EE', digit: 7, multiplier: 10000000, tolerance: 0.1, tempCoeff: 5, textClass: 'text-black' },
  { id: 'gray', name: 'မီးခိုး (Gray)', color: '#808080', digit: 8, multiplier: 100000000, tolerance: 0.05, tempCoeff: 1, textClass: 'text-white' },
  { id: 'white', name: 'အဖြူ (White)', color: '#FFFFFF', digit: 9, multiplier: 1000000000, textClass: 'text-black' },
  { id: 'gold', name: 'ရွှေ (Gold)', color: '#FFD700', multiplier: 0.1, tolerance: 5, textClass: 'text-black' },
  { id: 'silver', name: 'ငွေ (Silver)', color: '#C0C0C0', multiplier: 0.01, tolerance: 10, textClass: 'text-black' },
];

const EIA96_VALUES = [
  100, 102, 105, 107, 110, 113, 115, 118, 121, 124, 127, 130, 133, 137, 140, 143, 147, 150, 154, 158, 162, 165, 169, 174, 178, 182, 187, 191, 196, 200, 205, 210, 215, 221, 226, 232, 237, 243, 249, 255, 261, 267, 274, 280, 287, 294, 301, 309, 316, 324, 332, 340, 348, 357, 365, 374, 383, 392, 402, 412, 422, 432, 442, 453, 464, 475, 487, 499, 511, 523, 536, 549, 562, 576, 590, 604, 619, 634, 649, 665, 681, 698, 715, 732, 750, 768, 787, 806, 825, 845, 866, 887, 909, 931, 953, 976
];

const EIA96_MULTIPLIERS = { 'Z': 0.001, 'Y': 0.01, 'R': 0.01, 'X': 0.1, 'S': 0.1, 'A': 1, 'B': 10, 'H': 10, 'C': 100, 'D': 1000, 'E': 10000, 'F': 100000 };

const formatOhms = (ohms) => {
  if (ohms === null || ohms === undefined || isNaN(ohms)) return 'Invalid';
  if (ohms === 0) return '0 Ω';
  if (ohms >= 1e9) return parseFloat((ohms / 1e9).toFixed(3)) + ' GΩ';
  if (ohms >= 1e6) return parseFloat((ohms / 1e6).toFixed(3)) + ' MΩ';
  if (ohms >= 1e3) return parseFloat((ohms / 1e3).toFixed(3)) + ' kΩ';
  return parseFloat(ohms.toFixed(3)) + ' Ω';
};

const getFontSizeClass = (text) => {
  if (!text) return 'text-4xl';
  const len = text.length;
  if (len > 15) return 'text-2xl md:text-3xl';
  if (len > 10) return 'text-3xl md:text-4xl';
  return 'text-4xl md:text-5xl';
};

const getApiKey = () => {
  try {
    const local = localStorage.getItem('VITE_GEMINI_API_KEY');
    if (local) return local;
  } catch(e) {}

  try {
    if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_GEMINI_API_KEY) {
      return import.meta.env.VITE_GEMINI_API_KEY;
    }
  } catch (e) {}
  return ""; 
};

// --- Matrix Digital Rain Component ---
const MatrixRain = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%^&*()_+-=~[]{}|;:,.<>?ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ'.split('');
    const fontSize = 16;
    const columns = canvas.width / fontSize;
    const drops = [];
    for (let x = 0; x < columns; x++) drops[x] = 1;

    const draw = () => {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#0F0'; 
      ctx.font = fontSize + 'px monospace';

      for (let i = 0; i < drops.length; i++) {
        const text = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);
        if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }
    };

    const interval = setInterval(draw, 33);
    return () => { clearInterval(interval); window.removeEventListener('resize', resizeCanvas); };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black">
      <canvas ref={canvasRef} className="absolute inset-0 block w-full h-full" />
      <div className="relative z-10 text-center animate-pulse">
        <Zap className="text-green-500 mx-auto mb-4" size={64} />
        <h1 className="text-3xl font-mono text-green-500 font-bold tracking-[0.2em] shadow-green-500/50 drop-shadow-lg">
          INITIALIZING...
        </h1>
      </div>
    </div>
  );
};

// --- AI Insight Component (Inside Tabs) ---
const AIInsightBox = ({ valueStr, componentType, isDark }) => {
  const [insight, setInsight] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { setInsight(''); setError(''); }, [valueStr]);

  const handleAskAI = async () => {
    if (!valueStr || valueStr === 'Invalid' || valueStr === '0 Ω' || valueStr === '- Ω') return;
    setLoading(true); setError(''); setInsight('');

    const apiKey = getApiKey(); 
    if (!apiKey) {
      setError("API Key မတွေ့ပါ။ Cloudflare တွင် VITE_GEMINI_API_KEY ကို သေချာထည့်သွင်းပြီး Rebuild ပြန်လုပ်ပေးပါ။");
      setLoading(false); return;
    }

    // Reverted to gemini-3-flash-preview as requested
    const modelName = "gemini-3-flash-preview"; 
    const prompt = `ဒီ ${valueStr} တန်ဖိုးရှိတဲ့ ${componentType} ကို အီလက်ထရောနစ် ပတ်လမ်း (Electronic Circuits) တွေမှာ ဘယ်လိုနေရာတွေ၊ ဘယ်လိုလုပ်ဆောင်ချက်တွေအတွက် အများဆုံး သုံးလေ့ရှိလဲ ဆိုတာကို အီလက်ထရောနစ် ဝါသနာရှင်တွေ နားလည်လွယ်အောင် မြန်မာလို (Burmese language) တိုတိုတုတ်တုတ်နဲ့ အချက်အလက်ကျကျ ရှင်းပြပေးပါ။`;

    let delay = 1000;
    for (let i = 0; i < 3; i++) {
      try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            systemInstruction: { parts: [{ text: "You are a helpful and knowledgeable electronics engineering assistant. You explain component usage clearly and concisely. Always respond entirely in the Burmese language." }] }
          })
        });

        if (!response.ok) {
           let errMsg = 'API request failed';
           try { const errData = await response.json(); errMsg = errData.error?.message || errMsg; } catch(e) {}
           throw new Error(errMsg);
        }

        const data = await response.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        
        if (text) { setInsight(text); break; } 
        else throw new Error('No content received from AI');
        
      } catch (err) {
        if (i === 2) { setError(`ဆာဗာနှင့် ချိတ်ဆက်ရာတွင် အခက်အခဲရှိနေပါသည်။ API Key ကိုစစ်ဆေးပါ။`); } 
        else { await new Promise(resolve => setTimeout(resolve, delay)); delay *= 2; }
      }
    }
    setLoading(false);
  };

  if (!valueStr || valueStr === 'Invalid' || valueStr === '0 Ω' || valueStr === '- Ω') return null;

  return (
    <div className={`mt-6 rounded-xl p-5 md:p-6 shadow-sm transition-all duration-300 border ${isDark ? 'bg-indigo-900/20 border-indigo-800/50' : 'bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-100'}`}>
      
      {!insight && !loading && !error && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className={`flex items-center gap-3 ${isDark ? 'text-indigo-300' : 'text-indigo-900'}`}>
            <Bot className={isDark ? 'text-indigo-400' : 'text-indigo-500'} size={24} />
            <span className="font-medium text-sm md:text-base text-center sm:text-left">ဒီတန်ဖိုးကို ဘယ်လိုနေရာတွေမှာ သုံးလဲ သိချင်ပါသလား?</span>
          </div>
          <button 
            onClick={handleAskAI}
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium text-sm transition-colors shadow-sm whitespace-nowrap w-full sm:w-auto"
          >
            <span>✨ AI အကြံပြုချက်တောင်းမည် ✨</span>
          </button>
        </div>
      )}

      {loading && (
        <div className="flex items-center justify-center gap-3 py-4 text-indigo-500">
          <Loader2 className="animate-spin" size={24} />
          <span className="font-medium animate-pulse">Gemini 3 မှ အချက်အလက် ရှာဖွေနေပါသည်...</span>
        </div>
      )}

      {error && (
        <div className="text-center py-2">
          <p className="text-red-500 mb-3 text-sm font-medium leading-relaxed">{error}</p>
          <button 
            onClick={handleAskAI}
            className={`px-4 py-2 border rounded-lg text-sm font-medium transition-colors ${isDark ? 'border-indigo-700 text-indigo-400 hover:bg-indigo-900/50' : 'border-indigo-200 text-indigo-600 hover:bg-indigo-100'}`}
          >
            ထပ်မံကြိုးစားမည်
          </button>
        </div>
      )}

      {insight && !loading && (
        <div className="animate-in fade-in slide-in-from-bottom-2 duration-500 text-left">
          <div className={`flex items-center gap-2 mb-3 font-bold border-b pb-2 ${isDark ? 'text-indigo-300 border-indigo-800/50' : 'text-indigo-800 border-indigo-100'}`}>
            <Sparkles size={18} className="text-amber-500" />
            AI အကြံပြုချက် (Gemini 3 Flash)
          </div>
          <div className={`text-sm leading-relaxed whitespace-pre-wrap ${isDark ? 'text-indigo-200/90' : 'text-indigo-900'}`}>
            {insight.replace(/\*/g, '')}
          </div>
          <div className={`mt-4 pt-3 border-t text-right ${isDark ? 'border-indigo-800/50' : 'border-indigo-100'}`}>
             <button 
              onClick={handleAskAI}
              className={`text-xs font-medium transition-colors inline-flex items-center justify-center gap-1 ml-auto whitespace-nowrap ${isDark ? 'text-indigo-400 hover:text-indigo-300' : 'text-indigo-500 hover:text-indigo-700'}`}
            >
              <Bot size={14} className="flex-shrink-0" /> 
              <span>✨ ပြန်လည်မေးမြန်းမည် ✨</span>
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

// --- Reusable Visual Resistor ---
const VisualResistor = ({ bandsArr, isDark }) => (
  <div className="flex justify-center mb-10 overflow-hidden py-4">
    <div className="relative flex items-center">
      <div className={`w-16 h-2 rounded-l-full ${isDark ? 'bg-slate-600' : 'bg-slate-300'}`}></div>
      <div className="h-16 bg-[#e2c792] rounded-xl flex items-center px-4 gap-2 md:gap-4 shadow-inner relative border border-[#c1a662]">
        {bandsArr.map((colorId, i) => {
          const colorObj = COLORS.find(c => c.id === colorId);
          return (
            <div key={i} className="h-full w-4 md:w-6 shadow-sm border-x border-black/5" style={{ backgroundColor: colorObj?.color || 'transparent' }} />
          );
        })}
      </div>
      <div className={`w-16 h-2 rounded-r-full ${isDark ? 'bg-slate-600' : 'bg-slate-300'}`}></div>
    </div>
  </div>
);

// --- MAIN APP COMPONENT ---
export default function App() {
  const [appLoading, setAppLoading] = useState(true);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [activeTab, setActiveTab] = useState('color'); 

  useEffect(() => { const timer = setTimeout(() => { setAppLoading(false); }, 2500); return () => clearTimeout(timer); }, []);
  useEffect(() => { if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) { setIsDarkMode(true); } }, []);

  // -- State: Color Code --
  const [bandCount, setBandCount] = useState(4);
  const [bands, setBands] = useState(['brown', 'black', 'red', 'gold', 'black', 'black']);
  const [colorResult, setColorResult] = useState({ resistance: 0, tolerance: 0, tempCoeff: null });

  // -- State: SMD --
  const [smdInput, setSmdInput] = useState('');
  const [smdResult, setSmdResult] = useState(null);

  // -- State: Reverse Calculator --
  const [revInput, setRevInput] = useState('1');
  const [revUnit, setRevUnit] = useState('1000'); 
  const [revBands, setRevBands] = useState(['brown', 'black', 'red', 'gold']);

  // -- State: LED --
  const [ledVs, setLedVs] = useState('9');
  const [ledVf, setLedVf] = useState('2');
  const [ledIf, setLedIf] = useState('20');
  
  // -- State: Series/Parallel --
  const [spList, setSpList] = useState([{id: 1, val: '100'}, {id: 2, val: '100'}]);

  // -- State: Ohm's Law --
  const [ohmData, setOhmData] = useState({ v: '', i: '', r: '', p: '' });
  const [ohmError, setOhmError] = useState('');

  // -- State: Capacitor --
  const [capInput, setCapInput] = useState('');

  // -- State: AI Chat Floating Feature --
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([
    { role: 'model', parts: [{ text: "မင်္ဂလာပါ! ကျွန်တော်က အီလက်ထရောနစ်နဲ့ ပတ်သက်ပြီး အကူအညီပေးမယ့် AI Assistant ပါ။ သိချင်တာရှိရင် မေးလို့ရပါတယ် ခင်ဗျာ။ ✨" }] }
  ]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => { messagesEndRef.current?.scrollIntoView({ behavior: "smooth" }); };
  useEffect(() => { scrollToBottom(); }, [chatMessages, isChatOpen]);

  // --- Logic: Color to Value ---
  useEffect(() => {
    let resistance = 0, tolerance = 0, tempCoeff = null;
    const b1 = COLORS.find(c => c.id === bands[0])?.digit ?? 0;
    const b2 = COLORS.find(c => c.id === bands[1])?.digit ?? 0;
    if (bandCount === 4) {
      const mult = COLORS.find(c => c.id === bands[2])?.multiplier ?? 1;
      tolerance = COLORS.find(c => c.id === bands[3])?.tolerance ?? 20; 
      resistance = ((b1 * 10) + b2) * mult;
    } else {
      const b3 = COLORS.find(c => c.id === bands[2])?.digit ?? 0;
      const mult = COLORS.find(c => c.id === bands[3])?.multiplier ?? 1;
      tolerance = COLORS.find(c => c.id === bands[4])?.tolerance ?? 20;
      resistance = ((b1 * 100) + (b2 * 10) + b3) * mult;
      if (bandCount === 6) tempCoeff = COLORS.find(c => c.id === bands[5])?.tempCoeff ?? null;
    }
    setColorResult({ resistance, tolerance, tempCoeff });
  }, [bands, bandCount]);

  const handleBandChange = (index, colorId) => {
    const newBands = [...bands];
    newBands[index] = colorId;
    setBands(newBands);
  };

  // --- Logic: SMD ---
  useEffect(() => {
    const code = smdInput.trim().toUpperCase();
    if (!code) { setSmdResult(null); return; }
    let val = null;
    if (code.includes('R') || code.includes('K') || code.includes('M')) {
      let tempCode = code, mult = 1;
      if (code.includes('K')) { tempCode = code.replace('K', '.'); mult = 1e3; }
      else if (code.includes('M')) { tempCode = code.replace('M', '.'); mult = 1e6; }
      else { tempCode = code.replace('R', '.'); }
      const parsed = parseFloat(tempCode);
      if (!isNaN(parsed)) val = parsed * mult;
    } else if (/^\d{2}[A-Z]$/.test(code)) {
      const digits = parseInt(code.substring(0, 2), 10), letter = code.substring(2), idx = digits - 1;
      if (idx >= 0 && idx < 96 && EIA96_MULTIPLIERS[letter] !== undefined) val = EIA96_VALUES[idx] * EIA96_MULTIPLIERS[letter];
    } else if (/^\d{3,4}$/.test(code)) {
      const len = code.length, digits = parseInt(code.substring(0, len - 1), 10), mult = parseInt(code.substring(len - 1), 10);
      val = digits * Math.pow(10, mult);
    }
    setSmdResult(val);
  }, [smdInput]);

  // --- Logic: Reverse Calculator ---
  useEffect(() => {
    const val = parseFloat(revInput);
    if (isNaN(val) || val <= 0) { setRevBands(['black', 'black', 'black', 'gold']); return; }
    
    let targetOhms = val * parseFloat(revUnit);
    let multIndex = 0;
    
    if (targetOhms < 10) {
      if (targetOhms < 1) { targetOhms *= 100; multIndex = -2; } 
      else { targetOhms *= 10; multIndex = -1; } 
    } else {
      while (targetOhms >= 100) { targetOhms /= 10; multIndex++; }
    }
    
    targetOhms = Math.round(targetOhms);
    const d1 = Math.floor(targetOhms / 10);
    const d2 = targetOhms % 10;
    
    const c1 = COLORS.find(c => c.digit === d1)?.id || 'black';
    const c2 = COLORS.find(c => c.digit === d2)?.id || 'black';
    
    let c3 = 'black';
    if (multIndex === -1) c3 = 'gold';
    else if (multIndex === -2) c3 = 'silver';
    else c3 = COLORS.find(c => Math.log10(c.multiplier) === multIndex)?.id || 'black';
    
    setRevBands([c1, c2, c3, 'gold']); 
  }, [revInput, revUnit]);

  // --- Logic: Ohm's Law ---
  const handleOhmCalc = () => {
    let { v, i, r, p } = ohmData;
    let count = (v!==''?1:0) + (i!==''?1:0) + (r!==''?1:0) + (p!==''?1:0);
    if (count < 2) return setOhmError('အနည်းဆုံး တန်ဖိုး (၂) ခု ထည့်ပါ။');
    if (count > 2) return setOhmError('တန်ဖိုး (၂) ခုသာ ထည့်ပါ (ပိုနေသည်)။');
    setOhmError('');

    let fV = parseFloat(v), fI = parseFloat(i), fR = parseFloat(r), fP = parseFloat(p);
    if (v!=='' && i!=='') { fR = fV/fI; fP = fV*fI; }
    else if (v!=='' && r!=='') { fI = fV/fR; fP = (fV*fV)/fR; }
    else if (v!=='' && p!=='') { fI = fP/fV; fR = (fV*fV)/fP; }
    else if (i!=='' && r!=='') { fV = fI*fR; fP = fI*fI*fR; }
    else if (i!=='' && p!=='') { fV = fP/fI; fR = fP/(fI*fI); }
    else if (r!=='' && p!=='') { fV = Math.sqrt(fP*fR); fI = Math.sqrt(fP/fR); }

    setOhmData({ 
      v: parseFloat(fV.toFixed(4)).toString(), 
      i: parseFloat(fI.toFixed(4)).toString(), 
      r: parseFloat(fR.toFixed(4)).toString(), 
      p: parseFloat(fP.toFixed(4)).toString() 
    });
  };

  // --- Logic: AI Chat Send Message (Reverted to gemini-3-flash-preview) ---
  const handleSendChat = async () => {
    if (!chatInput.trim() || isChatLoading) return;
    
    const userMsg = { role: 'user', parts: [{ text: chatInput.trim() }] };
    const newHistory = [...chatMessages, userMsg];
    
    setChatMessages(newHistory);
    setChatInput('');
    setIsChatLoading(true);

    try {
      const apiKey = getApiKey();
      if (!apiKey) throw new Error("API Key လိုအပ်ပါသည်။");

      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: newHistory,
          systemInstruction: { parts: [{ text: "You are a helpful and knowledgeable electronics engineering AI assistant created by Min Khaing Zaw Oo. Answer questions clearly and concisely. Always respond entirely in the Burmese language." }] }
        })
      });

      if (!response.ok) throw new Error('Network error. Failed to fetch from Gemini API.');
      
      const data = await response.json();
      const aiText = data.candidates?.[0]?.content?.parts?.[0]?.text;

      if (aiText) {
        setChatMessages([...newHistory, { role: 'model', parts: [{ text: aiText }] }]);
      } else {
        throw new Error('No valid response received.');
      }
    } catch (err) {
      setChatMessages([...newHistory, { role: 'model', parts: [{ text: `⚠️ ချိတ်ဆက်မှု အခက်အခဲရှိနေပါသည်။ (${err.message})` }] }]);
    }
    
    setIsChatLoading(false);
  };

  // Render Check
  if (appLoading) return <MatrixRain />;

  const colorResultText = formatOhms(colorResult.resistance);
  const smdResultText = smdInput.length > 0 ? (smdResult !== null ? formatOhms(smdResult) : 'Invalid') : '- Ω';

  // Tabs structure
  const TABS = [
    { id: 'color', name: 'အရောင်ကုဒ် (Color)', icon: Settings2 },
    { id: 'smd', name: 'SMD (SMD)', icon: Cpu },
    { id: 'reverse', name: 'ပြောင်းပြန် (Reverse)', icon: RefreshCw },
    { id: 'led', name: 'LED (LED)', icon: Lightbulb },
    { id: 'sp', name: 'အပြိုင်/အတန်း (Series/Par)', icon: Network },
    { id: 'ohms', name: 'အုမ်းနိယာမ (Ohms)', icon: Zap },
    { id: 'cap', name: 'ကပါစီတာ (Capacitor)', icon: Layers },
  ];

  return (
    <div className={`min-h-screen font-sans transition-colors duration-300 pb-10 relative ${isDarkMode ? 'dark bg-slate-900 text-slate-200' : 'bg-slate-50 text-slate-800'}`}>
      
      {/* Floating Top Navigation */}
      <div className="absolute top-4 right-4 flex items-center gap-3 z-40">
        <button 
          onClick={() => setShowAbout(true)}
          className={`p-2.5 rounded-full transition-colors ${isDarkMode ? 'bg-slate-800 text-slate-300 hover:bg-slate-700' : 'bg-white text-slate-600 hover:bg-slate-200 shadow-sm'}`}
          title="About App"
        >
          <Info size={20} />
        </button>
        <button 
          onClick={() => setIsDarkMode(!isDarkMode)}
          className={`p-2.5 rounded-full transition-colors ${isDarkMode ? 'bg-amber-500/10 text-amber-400 hover:bg-amber-500/20' : 'bg-white text-slate-600 hover:bg-slate-200 shadow-sm'}`}
          title="Toggle Dark Mode"
        >
          {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </div>

      <div className="max-w-4xl mx-auto p-4 md:p-8 pt-16 md:pt-12">
        
        {/* Header */}
        <div className="text-center mb-8 animate-in slide-in-from-top-4 duration-500">
          <h1 className={`text-3xl md:text-4xl font-bold flex items-center justify-center gap-3 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
            <Zap className={isDarkMode ? 'text-green-400' : 'text-amber-500'} size={36} />
            ရီစစ်စတာ & SMD တန်ဖိုး တွက်စက်
          </h1>
          <p className={`mt-2 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Resistor Color Code & SMD Value Calculator Pro</p>
        </div>

        {/* Tabs (Pill Container) */}
        <div className="flex justify-center mb-6">
          <div className={`p-1 rounded-2xl flex flex-wrap justify-center gap-1.5 ${isDarkMode ? 'bg-slate-800' : 'bg-slate-200'}`}>
            {TABS.map(tab => (
              <button 
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 md:px-5 md:py-2.5 rounded-xl flex items-center gap-2 font-medium text-sm transition-all ${activeTab === tab.id 
                  ? (isDarkMode ? 'bg-slate-700 text-green-400 shadow-sm' : 'bg-white text-blue-600 shadow-sm') 
                  : (isDarkMode ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50' : 'text-slate-600 hover:text-slate-800 hover:bg-slate-300')}`}
              >
                <tab.icon size={16} />
                {tab.name}
              </button>
            ))}
          </div>
        </div>

        {/* --- 1. COLOR CODE CALCULATOR --- */}
        {activeTab === 'color' && (
          <div className={`rounded-2xl shadow-lg p-6 md:p-8 animate-in fade-in zoom-in duration-300 border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-transparent'}`}>
            
            <div className="flex justify-center gap-4 mb-8">
              {[4, 5, 6].map(num => (
                <button
                  key={num}
                  onClick={() => setBandCount(num)}
                  className={`px-4 py-2 rounded-full border-2 font-medium transition-all ${bandCount === num 
                    ? (isDarkMode ? 'border-green-500 bg-green-500/10 text-green-400' : 'border-blue-500 bg-blue-50 text-blue-700') 
                    : (isDarkMode ? 'border-slate-700 text-slate-400 hover:border-slate-600' : 'border-slate-200 text-slate-500 hover:border-blue-200')}`}
                >
                  {num} ဘန်း (Bands)
                </button>
              ))}
            </div>

            <VisualResistor bandsArr={bands.slice(0, bandCount)} isDark={isDarkMode} />

            <div className={`border rounded-xl p-6 text-center shadow-sm ${isDarkMode ? 'bg-slate-900/50 border-slate-700' : 'bg-slate-50 border-slate-100'}`}>
              <h3 className={`text-sm font-semibold uppercase tracking-wider mb-2 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>ခုခံမှုတန်ဖိုး (Resistance Result)</h3>
              
              <div className={`${getFontSizeClass(colorResultText)} font-bold mb-2 break-words px-2 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                {colorResultText}
              </div>
              
              <div className="flex flex-wrap justify-center gap-4 font-medium text-lg mt-4">
                <span className={`px-3 py-1 rounded-md border shadow-sm ${isDarkMode ? 'bg-slate-800 border-slate-600 text-slate-300' : 'bg-white border-slate-200 text-slate-600'}`}>
                  ±{colorResult.tolerance}% တိကျမှု (Tolerance)
                </span>
                {bandCount === 6 && colorResult.tempCoeff && (
                  <span className={`px-3 py-1 rounded-md border shadow-sm ${isDarkMode ? 'bg-slate-800 border-slate-600 text-slate-300' : 'bg-white border-slate-200 text-slate-600'}`}>
                    {colorResult.tempCoeff} ppm/°C
                  </span>
                )}
              </div>
              <AIInsightBox valueStr={colorResultText} componentType="ရိုးရိုး ရီစစ်စတာ (Through-hole Resistor)" isDark={isDarkMode} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
              {Array.from({ length: bandCount }).map((_, index) => {
                let label = ""; let availableColors = [];
                if (bandCount === 4) {
                  if (index === 0) { label = "၁ ဂဏန်း (1st Digit)"; availableColors = COLORS.filter(c => c.digit !== undefined); }
                  else if (index === 1) { label = "၂ ဂဏန်း (2nd Digit)"; availableColors = COLORS.filter(c => c.digit !== undefined); }
                  else if (index === 2) { label = "မြှောက်ကိန်း (Multiplier)"; availableColors = COLORS.filter(c => c.multiplier !== undefined); }
                  else if (index === 3) { label = "တိကျမှု (Tolerance)"; availableColors = COLORS.filter(c => c.tolerance !== undefined); }
                } else {
                  if (index === 0) { label = "၁ ဂဏန်း (1st Digit)"; availableColors = COLORS.filter(c => c.digit !== undefined); }
                  else if (index === 1) { label = "၂ ဂဏန်း (2nd Digit)"; availableColors = COLORS.filter(c => c.digit !== undefined); }
                  else if (index === 2) { label = "၃ ဂဏန်း (3rd Digit)"; availableColors = COLORS.filter(c => c.digit !== undefined); }
                  else if (index === 3) { label = "မြှောက်ကိန်း (Multiplier)"; availableColors = COLORS.filter(c => c.multiplier !== undefined); }
                  else if (index === 4) { label = "တိကျမှု (Tolerance)"; availableColors = COLORS.filter(c => c.tolerance !== undefined); }
                  else if (index === 5) { label = "အပူချိန်ဖော်ကိန်း (Temp Coeff)"; availableColors = COLORS.filter(c => c.tempCoeff !== undefined); }
                }

                return (
                  <div key={index} className={`p-4 rounded-xl border ${isDarkMode ? 'bg-slate-900/50 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                    <label className={`block text-sm font-bold mb-3 ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>{label}</label>
                    <div className="flex flex-col gap-2 h-56 overflow-y-auto pr-1 custom-scrollbar">
                      {availableColors.map(color => (
                        <button
                          key={color.id}
                          onClick={() => handleBandChange(index, color.id)}
                          className={`flex items-center gap-3 p-2 rounded-lg border transition-all ${bands[index] === color.id 
                            ? (isDarkMode ? 'border-green-500 bg-slate-800 shadow-sm ring-1 ring-green-500' : 'border-blue-500 bg-white shadow-sm ring-1 ring-blue-500') 
                            : (isDarkMode ? 'border-transparent hover:bg-slate-800' : 'border-transparent hover:bg-slate-200')}`}
                        >
                          <div className={`w-6 h-6 rounded-full shadow-sm border flex-shrink-0 ${isDarkMode ? 'border-slate-600' : 'border-slate-300'}`} style={{ backgroundColor: color.color }} />
                          <span className={`text-sm font-medium ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>{color.name.split(' ')[0]}</span>
                          <span className={`ml-auto text-xs ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                            {index < (bandCount === 4 ? 2 : 3) && color.digit !== undefined && color.digit}
                            {index === (bandCount === 4 ? 2 : 3) && color.multiplier !== undefined && `x${color.multiplier}`}
                            {index === (bandCount === 4 ? 3 : 4) && color.tolerance !== undefined && `±${color.tolerance}%`}
                            {index === 5 && color.tempCoeff !== undefined && `${color.tempCoeff}`}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* --- 2. SMD CODE CALCULATOR --- */}
        {activeTab === 'smd' && (
          <div className={`rounded-2xl shadow-lg p-6 md:p-12 animate-in fade-in zoom-in duration-300 max-w-2xl mx-auto border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-transparent'}`}>
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-24 h-16 bg-slate-900 rounded-md mb-6 shadow-md relative border border-slate-700">
                <div className={`absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-10 rounded-r-sm ${isDarkMode ? 'bg-slate-400' : 'bg-slate-300'}`}></div>
                <div className={`absolute right-0 top-1/2 -translate-y-1/2 w-1.5 h-10 rounded-l-sm ${isDarkMode ? 'bg-slate-400' : 'bg-slate-300'}`}></div>
                <span className="text-white font-mono text-2xl tracking-widest">{smdInput || '103'}</span>
              </div>
              <h2 className={`text-xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>SMD ကုဒ် ထည့်သွင်းပါ</h2>
              <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>ဥပမာ: 103, 4702, 4R7, 0R22, 01Y</p>
            </div>

            <div className="mb-8">
              <input type="text" value={smdInput} onChange={(e) => setSmdInput(e.target.value.toUpperCase())} placeholder="Enter SMD Code"
                className={`w-full text-center text-2xl font-mono uppercase border-2 rounded-xl py-4 focus:outline-none focus:ring-4 transition-all shadow-inner 
                  ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white focus:border-green-500 focus:ring-green-900/50 placeholder-slate-600' : 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500 focus:ring-blue-100 placeholder-slate-300'}`} />
            </div>

            <div className={`border rounded-xl p-6 md:p-8 text-center shadow-sm ${isDarkMode ? 'bg-slate-900/50 border-slate-700' : 'bg-slate-50 border-slate-100'}`}>
              <h3 className={`text-sm font-semibold uppercase tracking-wider mb-2 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>ခုခံမှုတန်ဖိုး (Resistance Result)</h3>
              <div className={`${smdResultText === 'Invalid' ? 'text-red-400 text-2xl' : getFontSizeClass(smdResultText)} font-bold break-words px-2 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                {smdResultText === 'Invalid' ? 'ကုဒ် မှားယွင်းနေပါသည် (Invalid Code)' : smdResultText}
              </div>
              {smdResult !== null && smdInput.length > 0 && <AIInsightBox valueStr={smdResultText} componentType="SMD (Surface Mount Device) ရီစစ်စတာ" isDark={isDarkMode} />}
            </div>

            <div className={`mt-8 p-4 rounded-lg text-sm leading-relaxed border ${isDarkMode ? 'bg-slate-900/80 text-slate-300 border-slate-700' : 'bg-blue-50 text-blue-800 border-blue-100'}`}>
              <strong className={`block mb-2 font-bold ${isDarkMode ? 'text-slate-200' : 'text-blue-900'}`}>အသုံးပြုနည်း လမ်းညွှန်:</strong>
              <ul className={`list-disc list-inside space-y-1.5 ml-2 ${isDarkMode ? 'text-slate-400' : 'text-blue-800/80'}`}>
                <li><strong>3-Digit:</strong> ရှေ့နှစ်လုံးက ဂဏန်း၊ နောက်တစ်လုံးက သုညအရေအတွက် (ဥပမာ 103 = 10kΩ)</li>
                <li><strong>4-Digit:</strong> ရှေ့သုံးလုံးက ဂဏန်း၊ နောက်တစ်လုံးက သုညအရေအတွက် (ဥပမာ 4702 = 47kΩ)</li>
                <li><strong>Decimal (R/K/M):</strong> 'R' သည် ဒသမသင်္ကေတဖြစ်သည် (ဥပမာ 4R7 = 4.7Ω, 4K7 = 4.7kΩ)</li>
                <li><strong>EIA-96:</strong> ဂဏန်းနှစ်လုံးနှင့် အက္ခရာတစ်လုံး ပါဝင်သည် (ဥပမာ 01Y = 1Ω)</li>
              </ul>
            </div>
          </div>
        )}

        {/* --- 3. REVERSE CALCULATOR --- */}
        {activeTab === 'reverse' && (
          <div className={`rounded-2xl shadow-lg p-6 md:p-12 animate-in fade-in zoom-in duration-300 max-w-2xl mx-auto border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-transparent'}`}>
            <h2 className={`text-xl font-bold mb-6 text-center ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>တန်ဖိုးမှ အရောင်သို့ ပြောင်းရန်</h2>
            <div className="flex gap-2 mb-8">
              <input type="number" value={revInput} onChange={(e) => setRevInput(e.target.value)} placeholder="Value"
                className={`w-2/3 text-2xl text-center font-bold border-2 rounded-xl px-4 py-4 focus:outline-none focus:ring-4 transition-all shadow-inner ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white focus:border-green-500 focus:ring-green-900/50' : 'bg-slate-50 border-slate-200 focus:border-blue-500 focus:ring-blue-100'}`} />
              <select value={revUnit} onChange={(e) => setRevUnit(e.target.value)}
                className={`w-1/3 text-xl font-bold border-2 rounded-xl px-2 focus:outline-none shadow-sm ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'}`}>
                <option value="1">Ω</option>
                <option value="1000">kΩ</option>
                <option value="1000000">MΩ</option>
              </select>
            </div>
            <VisualResistor bandsArr={revBands} isDark={isDarkMode} />
            <div className={`mt-6 p-5 rounded-xl border flex justify-center gap-3 flex-wrap shadow-sm ${isDarkMode ? 'bg-slate-900/50 border-slate-700' : 'bg-slate-50 border-slate-100'}`}>
              {revBands.map((colorId, i) => (
                <span key={i} className="px-4 py-1.5 rounded-full text-sm font-bold border shadow-sm" style={{ backgroundColor: COLORS.find(c=>c.id===colorId)?.color || '#000', color: COLORS.find(c=>c.id===colorId)?.textClass==='text-white'?'#fff':'#000' }}>
                  {COLORS.find(c=>c.id===colorId)?.name.split(' ')[0]}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* --- 4. LED CALCULATOR --- */}
        {activeTab === 'led' && (
          <div className={`rounded-2xl shadow-lg p-6 md:p-12 animate-in fade-in zoom-in duration-300 max-w-2xl mx-auto border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-transparent'}`}>
             <h2 className={`text-xl font-bold mb-6 text-center ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>LED အတွက် ရီစစ်စတာ တွက်ရန်</h2>
             <div className="space-y-5 mb-8">
                <div>
                  <label className={`block text-sm font-bold mb-2 ${isDarkMode?'text-slate-300':'text-slate-700'}`}>Source Voltage (ဘက်ထရီ ဗို့အား - V)</label>
                  <input type="number" value={ledVs} onChange={e=>setLedVs(e.target.value)} className={`w-full p-4 text-xl rounded-xl border-2 focus:outline-none focus:ring-4 ${isDarkMode?'bg-slate-900 border-slate-700 text-white focus:border-green-500 focus:ring-green-900/50':'bg-slate-50 border-slate-200 focus:border-blue-500 focus:ring-blue-100'}`} />
                </div>
                <div>
                  <label className={`block text-sm font-bold mb-2 ${isDarkMode?'text-slate-300':'text-slate-700'}`}>LED Forward Voltage (LED ဗို့အား - V)</label>
                  <input type="number" value={ledVf} onChange={e=>setLedVf(e.target.value)} className={`w-full p-4 text-xl rounded-xl border-2 focus:outline-none focus:ring-4 ${isDarkMode?'bg-slate-900 border-slate-700 text-white focus:border-green-500 focus:ring-green-900/50':'bg-slate-50 border-slate-200 focus:border-blue-500 focus:ring-blue-100'}`} />
                  <p className="text-xs mt-2 text-slate-500 font-medium">Red/Yellow: ~2V | Blue/White/Green: ~3.3V</p>
                </div>
                <div>
                  <label className={`block text-sm font-bold mb-2 ${isDarkMode?'text-slate-300':'text-slate-700'}`}>LED Current (လျှပ်စီးကြောင်း - mA)</label>
                  <input type="number" value={ledIf} onChange={e=>setLedIf(e.target.value)} className={`w-full p-4 text-xl rounded-xl border-2 focus:outline-none focus:ring-4 ${isDarkMode?'bg-slate-900 border-slate-700 text-white focus:border-green-500 focus:ring-green-900/50':'bg-slate-50 border-slate-200 focus:border-blue-500 focus:ring-blue-100'}`} />
                  <p className="text-xs mt-2 text-slate-500 font-medium">Standard LED: 20mA</p>
                </div>
             </div>
             
             {ledVs && ledVf && ledIf && parseFloat(ledVs) > parseFloat(ledVf) ? (
               <div className={`p-6 rounded-xl text-center border shadow-sm ${isDarkMode ? 'bg-green-900/20 border-green-800' : 'bg-green-50 border-green-200'}`}>
                 <div className="text-sm font-bold text-green-600 dark:text-green-400 mb-2 uppercase tracking-wider">လိုအပ်သော ရီစစ်စတာ (Required Resistor)</div>
                 <div className="text-4xl md:text-5xl font-bold mb-3 text-slate-800 dark:text-white">
                   {formatOhms((parseFloat(ledVs) - parseFloat(ledVf)) / (parseFloat(ledIf) / 1000))}
                 </div>
                 <div className="inline-block px-4 py-1.5 rounded-md text-sm font-bold bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 shadow-sm border border-slate-200 dark:border-slate-700">
                   ပါဝါ (Power): {(((parseFloat(ledVs) - parseFloat(ledVf)) * (parseFloat(ledIf) / 1000))*1000).toFixed(1)} mW
                 </div>
               </div>
             ) : (
               <div className={`p-6 text-center font-bold text-sm rounded-xl border ${isDarkMode ? 'bg-red-900/20 border-red-800/50 text-red-400' : 'bg-red-50 border-red-200 text-red-600'}`}>
                 Source Voltage သည် LED Voltage ထက် ကြီးရပါမည်။
               </div>
             )}
          </div>
        )}

        {/* --- 5. SERIES / PARALLEL TAB --- */}
        {activeTab === 'sp' && (
          <div className={`rounded-2xl shadow-lg p-6 md:p-12 animate-in fade-in zoom-in duration-300 max-w-2xl mx-auto border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-transparent'}`}>
            <h2 className={`text-xl font-bold mb-6 text-center ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>ရီစစ်စတာများ (Ohms ဖြင့်ထည့်ပါ)</h2>
            <div className="space-y-4 mb-8">
              {spList.map((item, index) => (
                <div key={item.id} className="flex gap-3 items-center">
                  <span className={`font-bold w-8 text-center bg-slate-200 dark:bg-slate-700 p-2 rounded-lg ${isDarkMode?'text-slate-300':'text-slate-700'}`}>R{index+1}</span>
                  <input type="number" value={item.val} onChange={(e)=>{
                    const nl = [...spList]; nl[index].val = e.target.value; setSpList(nl);
                  }} className={`flex-1 p-3 md:p-4 text-xl rounded-xl border-2 focus:outline-none focus:ring-4 ${isDarkMode?'bg-slate-900 border-slate-700 text-white focus:border-green-500 focus:ring-green-900/50':'bg-slate-50 border-slate-200 focus:border-blue-500 focus:ring-blue-100'}`} />
                  {spList.length > 2 && (
                    <button onClick={() => setSpList(spList.filter(x => x.id !== item.id))} className="p-3 md:p-4 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-xl transition-colors"><Trash2 size={24}/></button>
                  )}
                </div>
              ))}
              <button onClick={() => setSpList([...spList, {id: Date.now(), val: ''}])} className="flex items-center justify-center gap-2 w-full py-4 font-bold border-2 border-dashed border-slate-400 text-slate-500 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
                <Plus size={20}/> နောက်တစ်ခု ထပ်ထည့်မည်
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <div className={`p-6 rounded-xl text-center border shadow-sm ${isDarkMode?'bg-slate-900/50 border-slate-700':'bg-blue-50 border-blue-100'}`}>
                 <div className="text-sm font-bold text-blue-600 dark:text-blue-400 mb-2 uppercase tracking-wider">အတန်းဆက် (Series)</div>
                 <div className={`${getFontSizeClass(formatOhms(spList.reduce((acc, curr) => acc + (parseFloat(curr.val)||0), 0)))} font-bold dark:text-white`}>
                   {formatOhms(spList.reduce((acc, curr) => acc + (parseFloat(curr.val)||0), 0))}
                 </div>
               </div>
               <div className={`p-6 rounded-xl text-center border shadow-sm ${isDarkMode?'bg-slate-900/50 border-slate-700':'bg-purple-50 border-purple-100'}`}>
                 <div className="text-sm font-bold text-purple-600 dark:text-purple-400 mb-2 uppercase tracking-wider">အပြိုင် (Parallel)</div>
                 <div className={`${getFontSizeClass(formatOhms(1 / spList.reduce((acc, curr) => acc + (curr.val ? 1/parseFloat(curr.val) : 0), 0)))} font-bold dark:text-white`}>
                   {formatOhms(1 / spList.reduce((acc, curr) => acc + (curr.val ? 1/parseFloat(curr.val) : 0), 0))}
                 </div>
               </div>
            </div>
          </div>
        )}

        {/* --- 6. OHM'S LAW TAB --- */}
        {activeTab === 'ohms' && (
          <div className={`rounded-2xl shadow-lg p-6 md:p-12 animate-in fade-in zoom-in duration-300 max-w-2xl mx-auto border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-transparent'}`}>
            <h2 className={`text-xl font-bold mb-2 text-center ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>အုမ်းနိယာမ (Ohm's Law)</h2>
            <p className={`text-sm font-bold mb-6 text-center ${isDarkMode ? 'text-amber-400' : 'text-amber-600'}`}>အကွက် (၂) ကွက်တိတိ ဖြည့်ပြီး တွက်ပါ</p>
            
            {ohmError && <div className="p-4 mb-6 bg-red-100 border border-red-200 text-red-600 font-bold text-sm rounded-xl text-center shadow-sm">{ohmError}</div>}
            
            <div className="grid grid-cols-2 gap-4 md:gap-6 mb-8">
              <div><label className={`block text-sm font-bold mb-2 ${isDarkMode?'text-slate-300':'text-slate-600'}`}>Voltage (V)</label><input type="number" value={ohmData.v} onChange={e=>setOhmData({...ohmData, v:e.target.value})} className={`w-full p-4 text-xl rounded-xl border-2 focus:outline-none focus:ring-4 ${isDarkMode?'bg-slate-900 border-slate-700 text-white focus:border-green-500 focus:ring-green-900/50':'bg-slate-50 border-slate-200 focus:border-blue-500 focus:ring-blue-100'}`} /></div>
              <div><label className={`block text-sm font-bold mb-2 ${isDarkMode?'text-slate-300':'text-slate-600'}`}>Current (A)</label><input type="number" value={ohmData.i} onChange={e=>setOhmData({...ohmData, i:e.target.value})} className={`w-full p-4 text-xl rounded-xl border-2 focus:outline-none focus:ring-4 ${isDarkMode?'bg-slate-900 border-slate-700 text-white focus:border-green-500 focus:ring-green-900/50':'bg-slate-50 border-slate-200 focus:border-blue-500 focus:ring-blue-100'}`} /></div>
              <div><label className={`block text-sm font-bold mb-2 ${isDarkMode?'text-slate-300':'text-slate-600'}`}>Resistance (Ω)</label><input type="number" value={ohmData.r} onChange={e=>setOhmData({...ohmData, r:e.target.value})} className={`w-full p-4 text-xl rounded-xl border-2 focus:outline-none focus:ring-4 ${isDarkMode?'bg-slate-900 border-slate-700 text-white focus:border-green-500 focus:ring-green-900/50':'bg-slate-50 border-slate-200 focus:border-blue-500 focus:ring-blue-100'}`} /></div>
              <div><label className={`block text-sm font-bold mb-2 ${isDarkMode?'text-slate-300':'text-slate-600'}`}>Power (W)</label><input type="number" value={ohmData.p} onChange={e=>setOhmData({...ohmData, p:e.target.value})} className={`w-full p-4 text-xl rounded-xl border-2 focus:outline-none focus:ring-4 ${isDarkMode?'bg-slate-900 border-slate-700 text-white focus:border-green-500 focus:ring-green-900/50':'bg-slate-50 border-slate-200 focus:border-blue-500 focus:ring-blue-100'}`} /></div>
            </div>
            
            <div className="flex gap-4">
              <button onClick={() => setOhmData({v:'', i:'', r:'', p:''})} className="flex-1 py-4 rounded-xl border-2 border-slate-300 font-bold text-slate-600 hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-800 dark:text-slate-300 transition-colors">Clear</button>
              <button onClick={handleOhmCalc} className="flex-2 w-2/3 py-4 rounded-xl bg-blue-600 text-white font-bold text-lg hover:bg-blue-700 shadow-md transition-colors">တွက်မည် (Calculate)</button>
            </div>
          </div>
        )}

        {/* --- 7. CAPACITOR TAB --- */}
        {activeTab === 'cap' && (
          <div className={`rounded-2xl shadow-lg p-6 md:p-12 animate-in fade-in zoom-in duration-300 max-w-2xl mx-auto border ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-transparent'}`}>
            <div className="text-center mb-8">
              <h2 className={`text-xl font-bold mb-6 ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>ကပါစီတာ (Capacitor) ကုဒ်ဖတ်ရန်</h2>
              <input type="text" value={capInput} onChange={(e) => setCapInput(e.target.value.toUpperCase().replace(/[^0-9A-Z]/g, ''))} maxLength="4" placeholder="e.g. 104, 473J"
                className={`w-full text-center text-4xl font-mono uppercase border-2 rounded-xl py-5 focus:outline-none focus:ring-4 transition-all shadow-inner ${isDarkMode ? 'bg-slate-900 border-slate-700 text-white focus:border-green-500 focus:ring-green-900/50' : 'bg-slate-50 border-slate-200 focus:border-blue-500 focus:ring-blue-100'}`} />
              <p className="text-sm mt-3 font-medium text-slate-500">ကပါစီတာပေါ်ရှိ ဂဏန်း ၃ လုံး (သို့) အက္ခရာကို ရိုက်ထည့်ပါ</p>
            </div>
            
            <div className={`border rounded-xl p-8 text-center shadow-sm ${isDarkMode ? 'bg-slate-900/50 border-slate-700' : 'bg-slate-50 border-slate-100'}`}>
              {(() => {
                if(!capInput) return <div className="text-4xl text-slate-400 font-bold">-</div>;
                let val = null, tol = '';
                const match = capInput.match(/^(\d{2})(\d)([A-Z]?)$/);
                if (match) {
                   const base = parseInt(match[1]);
                   const mult = parseInt(match[2]);
                   val = base * Math.pow(10, mult); 
                   const tChar = match[3];
                   if(tChar==='J') tol = '±5%';
                   else if(tChar==='K') tol = '±10%';
                   else if(tChar==='M') tol = '±20%';
                   else if(tChar) tol = '(Unknown Tolerance)';
                } else if (/^\d{1,2}$/.test(capInput)) {
                   val = parseInt(capInput); 
                }

                if (val === null) return <div className="text-2xl font-bold text-red-500">ကုဒ် မှားယွင်းနေပါသည်</div>;

                let pf = val, nf = val / 1000, uf = val / 1000000;
                return (
                  <div className="animate-in zoom-in duration-300">
                    <div className="text-sm font-bold text-blue-500 dark:text-blue-400 mb-2 uppercase tracking-wider">တန်ဖိုး (Value)</div>
                    <div className="text-5xl font-bold text-slate-800 dark:text-white mb-6">
                      {uf >= 1 ? `${uf} µF` : nf >= 1 ? `${nf} nF` : `${pf} pF`}
                    </div>
                    <div className={`grid grid-cols-3 gap-3 text-sm md:text-base font-bold font-mono ${isDarkMode?'text-slate-300':'text-slate-700'}`}>
                      <div className={`p-3 border-2 rounded-xl bg-white dark:bg-slate-800 ${isDarkMode?'border-slate-700':'border-slate-200'}`}>{pf} pF</div>
                      <div className={`p-3 border-2 rounded-xl bg-white dark:bg-slate-800 ${isDarkMode?'border-slate-700':'border-slate-200'}`}>{nf} nF</div>
                      <div className={`p-3 border-2 rounded-xl bg-white dark:bg-slate-800 ${isDarkMode?'border-slate-700':'border-slate-200'}`}>{uf} µF</div>
                    </div>
                    {tol && <div className="mt-6 inline-block px-4 py-2 rounded-lg bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-sm font-bold border border-amber-200 dark:border-amber-800/50">Tolerance: {tol}</div>}
                  </div>
                )
              })()}
            </div>
          </div>
        )}

      </div>

      {/* --- AI CHAT FLOATING FEATURE --- */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
        
        {/* Chat Window */}
        {isChatOpen && (
          <div className={`mb-4 w-[90vw] sm:w-96 h-[60vh] sm:h-[500px] flex flex-col rounded-2xl shadow-2xl border overflow-hidden animate-in slide-in-from-bottom-5 duration-300 ${isDarkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-slate-200'}`}>
            
            {/* Chat Header */}
            <div className={`flex justify-between items-center px-4 py-3 border-b ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-indigo-600 border-indigo-700'}`}>
              <div className="flex items-center gap-2 text-white">
                <Bot size={20} className="text-amber-300" />
                <span className="font-bold text-sm">Electronics AI Assistant</span>
              </div>
              <button onClick={() => setIsChatOpen(false)} className="text-white hover:text-red-300 transition-colors"><X size={20} /></button>
            </div>

            {/* Chat Messages */}
            <div className={`flex-1 overflow-y-auto p-4 space-y-4 ${isDarkMode ? 'bg-slate-900' : 'bg-slate-50'}`}>
              {chatMessages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm ${msg.role === 'user' ? 'bg-indigo-600 text-white rounded-tr-sm' : (isDarkMode ? 'bg-slate-800 text-slate-200 border border-slate-700 rounded-tl-sm' : 'bg-white border border-slate-200 text-slate-800 rounded-tl-sm')}`}>
                    {msg.parts[0].text.replace(/\*/g, '')}
                  </div>
                </div>
              ))}
              {isChatLoading && (
                <div className="flex justify-start">
                  <div className={`max-w-[80%] rounded-2xl px-4 py-3 shadow-sm flex items-center gap-2 ${isDarkMode ? 'bg-slate-800 border border-slate-700' : 'bg-white border border-slate-200'}`}>
                    <Loader2 size={16} className="animate-spin text-indigo-500" />
                    <span className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Gemini စဉ်းစားနေပါသည်...</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Chat Input */}
            <div className={`p-3 border-t flex gap-2 ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
              <input 
                type="text" 
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                placeholder="မေးခွန်းရိုက်ထည့်ပါ..."
                className={`flex-1 px-4 py-2 rounded-full border focus:outline-none focus:ring-2 text-sm transition-all ${isDarkMode ? 'bg-slate-900 border-slate-600 text-white focus:ring-indigo-500' : 'bg-slate-100 border-slate-300 text-slate-800 focus:ring-indigo-400'}`}
              />
              <button 
                onClick={handleSendChat}
                disabled={isChatLoading || !chatInput.trim()}
                className="p-2.5 rounded-full bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Send size={18} className={isChatLoading ? 'animate-pulse' : ''} />
              </button>
            </div>
          </div>
        )}

        {/* Floating Button */}
        <button 
          onClick={() => setIsChatOpen(!isChatOpen)}
          className={`p-4 rounded-full shadow-2xl transition-transform hover:scale-110 active:scale-95 flex items-center justify-center ${isChatOpen ? 'bg-red-500 text-white' : 'bg-indigo-600 text-white hover:bg-indigo-700'}`}
        >
          {isChatOpen ? <X size={28} /> : <MessageCircle size={28} />}
        </button>
      </div>

      {/* --- ABOUT MODAL --- */}
      {showAbout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className={`relative w-full max-w-sm rounded-2xl shadow-2xl p-6 animate-in zoom-in-95 duration-200 ${isDarkMode ? 'bg-slate-800 border border-slate-700 text-white' : 'bg-white text-slate-900'}`}>
            <button onClick={() => setShowAbout(false)} className={`absolute top-4 right-4 p-1.5 rounded-full transition-colors ${isDarkMode ? 'hover:bg-slate-700 text-slate-400' : 'hover:bg-slate-100 text-slate-500'}`}><X size={20} /></button>
            <div className="text-center mb-6 mt-2">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 bg-gradient-to-tr from-green-400 to-blue-500 shadow-lg"><Cpu size={32} className="text-white" /></div>
              <h2 className="text-2xl font-bold mb-1">About App</h2>
              <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Resistor & SMD Value Calculator Pro</p>
            </div>
            <div className={`rounded-xl p-4 mb-6 ${isDarkMode ? 'bg-slate-900/50 border border-slate-700' : 'bg-slate-50 border border-slate-100'}`}>
              <div className="flex flex-col gap-1 text-center">
                <span className={`text-xs uppercase tracking-wider font-semibold ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Created By</span>
                <span className="font-bold text-lg text-transparent bg-clip-text bg-gradient-to-r from-green-500 to-emerald-400 drop-shadow-sm">Min Khaing Zaw Oo</span>
              </div>
            </div>
            <a href="https://t.me/mkzo2" target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-medium transition-colors shadow-md shadow-blue-500/20">
              ဆက်သွယ်ရန် 📌 (Telegram) <ExternalLink size={18} />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}