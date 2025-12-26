import React, { useState, useMemo } from 'react';
import {
  Music,
  Activity,
  Grid as GridIcon,
  List,
  Disc,
  Settings2,
  ArrowRight,
  Zap,
  RefreshCw,
  Volume2,
  Info,
  Plus,
  Minus
} from 'lucide-react';

// ============================================================================
// DATA STRUCTURE - Circle of Fifths
// ============================================================================
const KEY_DATA = [
  // Major Keys (Type: 'Major', B-codes)
  { label: 'C', type: 'Major', index: 0, camelot: '8B' },
  { label: 'G', type: 'Major', index: 1, camelot: '9B' },
  { label: 'D', type: 'Major', index: 2, camelot: '10B' },
  { label: 'A', type: 'Major', index: 3, camelot: '11B' },
  { label: 'E', type: 'Major', index: 4, camelot: '12B' },
  { label: 'B', type: 'Major', index: 5, camelot: '1B' },
  { label: 'F#', type: 'Major', index: 6, camelot: '2B' },
  { label: 'Db', type: 'Major', index: 7, camelot: '3B' },
  { label: 'Ab', type: 'Major', index: 8, camelot: '4B' },
  { label: 'Eb', type: 'Major', index: 9, camelot: '5B' },
  { label: 'Bb', type: 'Major', index: 10, camelot: '6B' },
  { label: 'F', type: 'Major', index: 11, camelot: '7B' },
  // Minor Keys (Type: 'Minor', A-codes)
  { label: 'A', type: 'Minor', index: 0, camelot: '8A' },
  { label: 'E', type: 'Minor', index: 1, camelot: '9A' },
  { label: 'B', type: 'Minor', index: 2, camelot: '10A' },
  { label: 'F#', type: 'Minor', index: 3, camelot: '11A' },
  { label: 'Db', type: 'Minor', index: 4, camelot: '12A' },
  { label: 'Ab', type: 'Minor', index: 5, camelot: '1A' },
  { label: 'Eb', type: 'Minor', index: 6, camelot: '2A' },
  { label: 'Bb', type: 'Minor', index: 7, camelot: '3A' },
  { label: 'F', type: 'Minor', index: 8, camelot: '4A' },
  { label: 'C', type: 'Minor', index: 9, camelot: '5A' },
  { label: 'G', type: 'Minor', index: 10, camelot: '6A' },
  { label: 'D', type: 'Minor', index: 11, camelot: '7A' },
];

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

// Calculate tempo ranges
const calculateTempoRanges = (bpm) => ({
  mixLow: Math.round(bpm * 0.92),
  mixHigh: Math.round(bpm * 1.08),
  wideLow: Math.round(bpm * 0.84),
  wideHigh: Math.round(bpm * 1.16),
  halfTime: Math.round(bpm / 2),
  doubleTime: Math.round(bpm * 2),
});

// Find harmonic matches
const findMatches = (selectedKey) => {
  if (!selectedKey) return [];

  const matches = [];
  const { index, type } = selectedKey;

  // Helper to safely wrap index
  const wrapIndex = (idx) => ((idx % 12) + 12) % 12;

  // Relative (same index, different type) - Energy Switch
  const relative = KEY_DATA.find(
    k => k.index === index && k.type !== type
  );
  if (relative) {
    matches.push({
      ...relative,
      relationship: 'Energy Switch',
      description: 'Relative Major/Minor'
    });
  }

  // Dominant (index + 1, same type) - Energy Boost
  const dominant = KEY_DATA.find(
    k => k.index === wrapIndex(index + 1) && k.type === type
  );
  if (dominant) {
    matches.push({
      ...dominant,
      relationship: 'Energy Boost',
      description: 'Perfect Fifth Up'
    });
  }

  // Subdominant (index - 1, same type) - Energy Drop
  const subdominant = KEY_DATA.find(
    k => k.index === wrapIndex(index - 1) && k.type === type
  );
  if (subdominant) {
    matches.push({
      ...subdominant,
      relationship: 'Energy Drop',
      description: 'Perfect Fourth Up'
    });
  }

  return matches;
};

// ============================================================================
// REUSABLE GLASS PANEL COMPONENT
// ============================================================================
const GlassPanel = ({ children, className = '' }) => (
  <div className={`relative bg-white/[0.04] backdrop-blur-2xl border border-white/10 rounded-3xl shadow-2xl overflow-hidden ${className}`}>
    {/* Top edge shine */}
    <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
    {children}
  </div>
);

// ============================================================================
// STAT CARD COMPONENT
// ============================================================================
const StatCard = ({ label, value, color, icon: Icon }) => (
  <div className="flex flex-col items-center gap-2 p-4 bg-white/[0.02] rounded-2xl border border-white/5">
    <Icon className={`w-5 h-5 ${color}`} />
    <div className="text-2xl font-bold text-white">{value}</div>
    <div className="text-xs text-white/40 uppercase tracking-wider">{label}</div>
  </div>
);

// ============================================================================
// MAIN COMPONENT
// ============================================================================
export default function HarmonyMatch() {
  // State Management
  const [bpm, setBpm] = useState(128);
  const [selectedKey, setSelectedKey] = useState(null);
  const [inputMode, setInputMode] = useState('note'); // 'note' or 'code'
  const [noteType, setNoteType] = useState('Major'); // 'Major' or 'Minor'
  const [mobileView, setMobileView] = useState('both'); // 'tempo', 'keys', 'both'

  // Computed Values
  const tempoRanges = useMemo(() => calculateTempoRanges(bpm), [bpm]);
  const harmonicMatches = useMemo(() => findMatches(selectedKey), [selectedKey]);

  // Get note buttons for Note input mode
  const noteButtons = useMemo(() => {
    const notes = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F'];
    return notes.map(note => KEY_DATA.find(k => k.label === note && k.type === noteType));
  }, [noteType]);

  // Get code buttons for Code input mode
  const codeButtonsMinor = useMemo(() =>
    KEY_DATA.filter(k => k.type === 'Minor').sort((a, b) => {
      const numA = parseInt(a.camelot);
      const numB = parseInt(b.camelot);
      return numA - numB;
    }), []
  );

  const codeButtonsMajor = useMemo(() =>
    KEY_DATA.filter(k => k.type === 'Major').sort((a, b) => {
      const numA = parseInt(a.camelot);
      const numB = parseInt(b.camelot);
      return numA - numB;
    }), []
  );

  // Handlers
  const handleBpmChange = (value) => {
    const newBpm = Math.max(20, Math.min(300, parseInt(value) || 20));
    setBpm(newBpm);
  };

  const handleKeySelect = (key) => {
    setSelectedKey(key);
  };

  // =========================================================================
  // RENDER: TEMPO ANALYSIS SECTION
  // =========================================================================
  const renderTempoSection = () => (
    <GlassPanel className="p-6 lg:p-8">
      <div className="flex flex-col gap-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <Activity className="w-6 h-6 text-cyan-400" />
          <h2 className="text-xl font-bold text-white">Tempo Analysis</h2>
        </div>

        {/* BPM Controls */}
        <div className="flex flex-col lg:flex-row items-center gap-6">
          {/* Left: BPM Input & Controls */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => handleBpmChange(bpm - 1)}
              className="w-12 h-12 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 flex items-center justify-center transition-all"
            >
              <Minus className="w-5 h-5 text-white" />
            </button>

            <div className="flex flex-col items-center gap-2">
              <input
                type="number"
                value={bpm}
                onChange={(e) => handleBpmChange(e.target.value)}
                className="w-32 text-6xl font-bold text-center bg-transparent text-white outline-none"
                min="20"
                max="300"
              />
              <div className="text-white/40 text-sm uppercase tracking-wider">BPM</div>
            </div>

            <button
              onClick={() => handleBpmChange(bpm + 1)}
              className="w-12 h-12 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 flex items-center justify-center transition-all"
            >
              <Plus className="w-5 h-5 text-white" />
            </button>
          </div>

          {/* Center: Slider */}
          <div className="flex-1 w-full lg:w-auto px-4">
            <input
              type="range"
              min="20"
              max="300"
              value={bpm}
              onChange={(e) => handleBpmChange(e.target.value)}
              className="w-full h-2 bg-white/10 rounded-full appearance-none cursor-pointer accent-cyan-400"
              style={{
                background: `linear-gradient(to right, rgb(34 211 238) 0%, rgb(34 211 238) ${((bpm - 20) / 280) * 100}%, rgba(255,255,255,0.1) ${((bpm - 20) / 280) * 100}%, rgba(255,255,255,0.1) 100%)`
              }}
            />
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Mix Range ±8%"
            value={`${tempoRanges.mixLow}-${tempoRanges.mixHigh}`}
            color="text-emerald-400"
            icon={Zap}
          />
          <StatCard
            label="Wide Range ±16%"
            value={`${tempoRanges.wideLow}-${tempoRanges.wideHigh}`}
            color="text-amber-400"
            icon={RefreshCw}
          />
          <StatCard
            label="Half Time"
            value={tempoRanges.halfTime}
            color="text-violet-400"
            icon={Volume2}
          />
          <StatCard
            label="Double Time"
            value={tempoRanges.doubleTime}
            color="text-pink-400"
            icon={Volume2}
          />
        </div>
      </div>
    </GlassPanel>
  );

  // =========================================================================
  // RENDER: KEY SELECTION SECTION
  // =========================================================================
  const renderKeySection = () => (
    <GlassPanel className="p-6 lg:p-8 flex flex-col h-full">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <Music className="w-6 h-6 text-white" />
          <h2 className="text-xl font-bold text-white">Key Selection</h2>
        </div>

        {/* Input Mode Toggle */}
        <div className="flex bg-white/5 rounded-full p-1 border border-white/10">
          <button
            onClick={() => setInputMode('note')}
            className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
              inputMode === 'note'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white'
                : 'text-white/60 hover:text-white'
            }`}
          >
            Note
          </button>
          <button
            onClick={() => setInputMode('code')}
            className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
              inputMode === 'code'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white'
                : 'text-white/60 hover:text-white'
            }`}
          >
            Code
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1">
        {inputMode === 'note' ? (
          <div className="flex flex-col gap-6">
            {/* Note Grid */}
            <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3">
              {noteButtons.map((key) => (
                <button
                  key={key.camelot}
                  onClick={() => handleKeySelect(key)}
                  className={`aspect-square rounded-2xl border transition-all ${
                    selectedKey?.camelot === key.camelot
                      ? noteType === 'Major'
                        ? 'bg-gradient-to-br from-cyan-500 to-blue-600 border-cyan-400 shadow-lg shadow-cyan-500/50'
                        : 'bg-gradient-to-br from-pink-500 to-rose-600 border-pink-400 shadow-lg shadow-pink-500/50'
                      : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="flex flex-col items-center justify-center h-full">
                    <div className="text-2xl lg:text-3xl font-bold text-white">{key.label}</div>
                    <div className="text-xs text-white/60 mt-1">{key.camelot}</div>
                  </div>
                </button>
              ))}
            </div>

            {/* Major/Minor Toggle */}
            <div className="flex gap-3">
              <button
                onClick={() => setNoteType('Major')}
                className={`flex-1 py-4 rounded-2xl border font-medium transition-all ${
                  noteType === 'Major'
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 border-cyan-400 text-white'
                    : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10'
                }`}
              >
                Major
              </button>
              <button
                onClick={() => setNoteType('Minor')}
                className={`flex-1 py-4 rounded-2xl border font-medium transition-all ${
                  noteType === 'Minor'
                    ? 'bg-gradient-to-r from-pink-500 to-rose-600 border-pink-400 text-white'
                    : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10'
                }`}
              >
                Minor
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Minor Keys (A-codes) */}
            <div className="flex flex-col gap-3">
              <div className="text-sm font-medium text-white/40 uppercase tracking-wider mb-2">
                Minor Keys
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-3 gap-2">
                {codeButtonsMinor.map((key) => (
                  <button
                    key={key.camelot}
                    onClick={() => handleKeySelect(key)}
                    className={`aspect-square rounded-xl border transition-all ${
                      selectedKey?.camelot === key.camelot
                        ? 'bg-gradient-to-br from-pink-500 to-rose-600 border-pink-400 shadow-lg shadow-pink-500/50'
                        : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
                    }`}
                  >
                    <div className="flex flex-col items-center justify-center h-full">
                      <div className="text-xl font-bold text-white">{key.camelot}</div>
                      <div className="text-xs text-white/60 mt-1">{key.label}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Major Keys (B-codes) */}
            <div className="flex flex-col gap-3">
              <div className="text-sm font-medium text-white/40 uppercase tracking-wider mb-2">
                Major Keys
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-3 gap-2">
                {codeButtonsMajor.map((key) => (
                  <button
                    key={key.camelot}
                    onClick={() => handleKeySelect(key)}
                    className={`aspect-square rounded-xl border transition-all ${
                      selectedKey?.camelot === key.camelot
                        ? 'bg-gradient-to-br from-cyan-500 to-blue-600 border-cyan-400 shadow-lg shadow-cyan-500/50'
                        : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
                    }`}
                  >
                    <div className="flex flex-col items-center justify-center h-full">
                      <div className="text-xl font-bold text-white">{key.camelot}</div>
                      <div className="text-xs text-white/60 mt-1">{key.label}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Selected Key Display (Footer) */}
      {selectedKey && (
        <div className="mt-6 pt-6 border-t border-white/10">
          <div className="flex items-center justify-between bg-white/5 rounded-2xl p-4">
            <div className="flex items-center gap-4">
              <Disc className="w-6 h-6 text-white/60" />
              <div>
                <div className="text-sm text-white/40 uppercase tracking-wider">Current Selection</div>
                <div className="text-2xl font-bold text-white mt-1">
                  {selectedKey.label} {selectedKey.type}
                </div>
              </div>
            </div>
            <div className={`px-6 py-3 rounded-xl font-bold text-2xl ${
              selectedKey.type === 'Major'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600'
                : 'bg-gradient-to-r from-pink-500 to-rose-600'
            }`}>
              {selectedKey.camelot}
            </div>
          </div>
        </div>
      )}
    </GlassPanel>
  );

  // =========================================================================
  // RENDER: HARMONIC MATCHES SECTION
  // =========================================================================
  const renderMatchesSection = () => (
    <GlassPanel className="p-6 lg:p-8 flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Zap className="w-6 h-6 text-white" />
        <h2 className="text-xl font-bold text-white">Harmonic Matches</h2>
      </div>

      {/* Matches List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {!selectedKey ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-12">
            <Info className="w-12 h-12 text-white/20 mb-4" />
            <div className="text-white/40">Select a key to view harmonic matches</div>
          </div>
        ) : harmonicMatches.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-12">
            <Info className="w-12 h-12 text-white/20 mb-4" />
            <div className="text-white/40">No matches found</div>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {harmonicMatches.map((match) => (
              <button
                key={match.camelot}
                onClick={() => handleKeySelect(match)}
                className="flex items-center gap-4 p-4 bg-white/[0.02] hover:bg-white/[0.06] rounded-2xl border border-white/10 hover:border-white/20 transition-all group"
              >
                {/* Camelot Badge */}
                <div className={`px-4 py-2 rounded-xl font-bold text-lg ${
                  match.type === 'Major'
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600'
                    : 'bg-gradient-to-r from-pink-500 to-rose-600'
                }`}>
                  {match.camelot}
                </div>

                {/* Key Info */}
                <div className="flex-1 text-left">
                  <div className="text-white font-medium">
                    {match.label} {match.type}
                  </div>
                  <div className="text-white/40 text-sm mt-1">
                    {match.relationship}
                  </div>
                </div>

                {/* Arrow */}
                <ArrowRight className="w-5 h-5 text-white/40 group-hover:text-white transition-colors" />
              </button>
            ))}
          </div>
        )}
      </div>
    </GlassPanel>
  );

  // =========================================================================
  // RENDER: MOBILE TAB BAR
  // =========================================================================
  const renderMobileTabBar = () => (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50">
      <GlassPanel className="rounded-none rounded-t-3xl">
        <div className="flex items-center justify-around p-4">
          <button
            onClick={() => setMobileView('tempo')}
            className={`flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all ${
              mobileView === 'tempo' ? 'bg-white/10' : ''
            }`}
          >
            <Activity className={`w-5 h-5 ${mobileView === 'tempo' ? 'text-cyan-400' : 'text-white/40'}`} />
            <span className={`text-xs ${mobileView === 'tempo' ? 'text-white' : 'text-white/40'}`}>Tempo</span>
          </button>
          <button
            onClick={() => setMobileView('keys')}
            className={`flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all ${
              mobileView === 'keys' ? 'bg-white/10' : ''
            }`}
          >
            <Music className={`w-5 h-5 ${mobileView === 'keys' ? 'text-cyan-400' : 'text-white/40'}`} />
            <span className={`text-xs ${mobileView === 'keys' ? 'text-white' : 'text-white/40'}`}>Keys</span>
          </button>
          <button
            onClick={() => setMobileView('both')}
            className={`flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all ${
              mobileView === 'both' ? 'bg-white/10' : ''
            }`}
          >
            <GridIcon className={`w-5 h-5 ${mobileView === 'both' ? 'text-cyan-400' : 'text-white/40'}`} />
            <span className={`text-xs ${mobileView === 'both' ? 'text-white' : 'text-white/40'}`}>All</span>
          </button>
        </div>
      </GlassPanel>
    </div>
  );

  // =========================================================================
  // MAIN RENDER
  // =========================================================================
  return (
    <>
      {/* Custom Scrollbar Styles */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.2);
        }

        /* Hide number input spinners */
        input[type=number]::-webkit-inner-spin-button,
        input[type=number]::-webkit-outer-spin-button {
          -webkit-appearance: none;
          margin: 0;
        }
        input[type=number] {
          -moz-appearance: textfield;
        }
      `}</style>

      {/* Background */}
      <div className="min-h-screen bg-[#000000] relative overflow-hidden">
        {/* Ambient Orbs */}
        <div className="fixed top-[-20%] left-[-10%] w-[60vw] h-[60vw] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="fixed bottom-[-20%] right-[-10%] w-[60vw] h-[60vw] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none" />

        {/* Main Container */}
        <div className="relative z-10 p-4 lg:p-8 pb-24 lg:pb-8">
          {/* Header */}
          <header className="mb-8">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl">
                <Disc className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl lg:text-4xl font-bold text-white">HarmonyMatch</h1>
                <p className="text-white/40 mt-1">Professional DJ Mixing Tool</p>
              </div>
            </div>
          </header>

          {/* Mobile View Logic */}
          <div className="lg:hidden space-y-6">
            {(mobileView === 'tempo' || mobileView === 'both') && renderTempoSection()}
            {(mobileView === 'keys' || mobileView === 'both') && (
              <div className="grid grid-cols-1 gap-6">
                {renderKeySection()}
                {renderMatchesSection()}
              </div>
            )}
          </div>

          {/* Desktop Grid Layout */}
          <div className="hidden lg:grid lg:grid-cols-12 gap-6">
            {/* Row 1: Tempo Analysis - Full Width */}
            <div className="lg:col-span-12">
              {renderTempoSection()}
            </div>

            {/* Row 2: Key Selection (70%) + Matches (30%) */}
            <div className="lg:col-span-8">
              {renderKeySection()}
            </div>
            <div className="lg:col-span-4">
              {renderMatchesSection()}
            </div>
          </div>
        </div>

        {/* Mobile Tab Bar */}
        {renderMobileTabBar()}
      </div>
    </>
  );
}
