import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Send, 
  TreePine, 
  RefreshCw, 
  AlertCircle, 
  CheckCircle2, 
  Database, 
  Layers,
  ChevronRight,
  ChevronDown,
  Info
} from "lucide-react";

interface Summary {
  total_trees: number;
  total_cycles: number;
  largest_tree_root: string;
}

interface TreeStructure {
  [key: string]: TreeStructure;
}

interface Hierarchy {
  root: string;
  tree: TreeStructure;
  depth?: number;
  has_cycle?: boolean;
}

interface ApiResponse {
  user_id: string;
  email_id: string;
  college_roll_number: string;
  hierarchies: Hierarchy[];
  invalid_entries: string[];
  duplicate_edges: string[];
  summary: Summary;
}

const TreeNode: React.FC<{ name: string; structure: TreeStructure; level: number }> = ({ name, structure, level }) => {
  const [isOpen, setIsOpen] = useState(true);
  const hasChildren = Object.keys(structure).length > 0;

  return (
    <div className="ml-6 border-l border-white/5 pl-6 py-2 relative">
      <div className="absolute top-0 bottom-0 left-0 w-[1px] bg-gradient-to-b from-indigo-500/40 via-blue-500/10 to-transparent" />
      <div 
        className="flex items-center gap-4 group cursor-pointer relative"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="absolute -left-[29px] w-2 h-2 rounded-full bg-indigo-500/40 shadow-[0_0_8px_rgba(99,102,241,0.5)] z-10" />
        {hasChildren ? (
          isOpen ? <ChevronDown size={14} className="text-indigo-400" /> : <ChevronRight size={14} className="text-white/40" />
        ) : (
          <div className="w-[14px]" />
        )}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-white/[0.03] border border-white/5 group-hover:bg-indigo-500/10 group-hover:border-indigo-500/30 transition-all duration-300">
          <span className="text-[9px] uppercase tracking-widest text-indigo-400/60 font-black">Node</span>
          <span className="text-white font-serif italic text-base tracking-wide group-hover:text-indigo-200">{name}</span>
          {!hasChildren && <div className="w-1 h-1 rounded-full bg-cyan-400 animate-pulse" />}
        </div>
      </div>
      
      {isOpen && hasChildren && (
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            {Object.entries(structure).map(([childName, childStructure]) => (
              <TreeNode 
                key={childName} 
                name={childName} 
                structure={childStructure} 
                level={level + 1} 
              />
            ))}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
};

export default function App() {
  const [input, setInput] = useState<string>(
    JSON.stringify({ 
      data: ["A->B", "A->C", "B->D", "C->E", "E->F", "X->Y", "Y->Z", "Z->X", "P->Q", "Q->R", "G->H", "G->H", "G->I", "hello", "1->2", "A->"] 
    }, null, 2)
  );
  const [response, setResponse] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    try {
      let parsed;
      try {
        parsed = JSON.parse(input);
      } catch (e) {
        throw new Error("Invalid JSON format in input field.");
      }

      const res = await fetch("/bfhl", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to process request");
      }

      const data = await res.json();
      setResponse(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#040406] text-white font-sans selection:bg-indigo-500/30 flex flex-col relative overflow-hidden">
      {/* Dynamic Background Accents */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-indigo-600/15 rounded-full blur-[140px] -mr-64 -mt-64 pointer-events-none animate-pulse duration-[10s]" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[120px] -ml-40 -mb-40 pointer-events-none animate-pulse duration-[8s]" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-violet-600/5 rounded-full blur-[160px] pointer-events-none" />

      {/* Header Section */}
      <header className="p-8 md:px-12 flex justify-between items-center border-b border-white/5 backdrop-blur-xl bg-black/40 relative z-20">
        <div className="space-y-1">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-gradient-to-tr from-indigo-500 via-blue-500 to-indigo-700 rounded-lg flex items-center justify-center shadow-[0_0_20px_rgba(79,70,229,0.4)]">
              <Layers size={22} className="text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-serif tracking-tight font-semibold uppercase bg-clip-text text-transparent bg-gradient-to-r from-white via-white to-white/40">
                SRM Graph Processor
              </h1>
              <p className="text-[10px] uppercase tracking-[0.4em] text-indigo-400 font-black">Strategic Analysis Engine</p>
            </div>
          </div>
        </div>
        <div className="text-right hidden md:block">
          <div className="text-[11px] uppercase tracking-widest text-indigo-300 font-bold mb-1 flex items-center gap-2 justify-end">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)] animate-pulse"></span>
            System Active
          </div>
          <div className="text-xs font-light text-white/20 tracking-widest">{new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }).toUpperCase()}</div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-0 relative z-10">
        {/* Left Column: Input & Controls */}
        <div className="md:col-span-4 lg:col-span-5 p-8 md:p-12 space-y-12 border-r border-white/5 bg-white/[0.01]">
          <div className="space-y-6">
            <span className="text-[10px] uppercase tracking-[0.4em] text-indigo-400 font-bold block">Input Hub</span>
            <h2 className="text-6xl font-serif font-light leading-[1.05]">
              Graph <br />
              <span className="italic text-indigo-300 font-normal">Synthesis</span>
            </h2>
            <p className="text-sm text-white/40 font-light max-w-sm leading-relaxed">
              Inject your node arrays to visualize complex hierarchical structures and structural dependencies.
            </p>
          </div>

          <div className="space-y-6">
            <div className="space-y-3">
              <div className="flex justify-between items-center px-1">
                <label className="text-[9px] uppercase tracking-[0.2em] text-white/40 font-semibold">Schema: application/json</label>
                <button 
                  onClick={() => setInput(JSON.stringify({ data: [] }, null, 2))}
                  className="text-[9px] uppercase tracking-widest text-indigo-400/60 hover:text-indigo-400 transition-colors border-b border-indigo-400/20 pb-0.5"
                >
                  Clear Buffer
                </button>
              </div>
              <div className="relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-br from-indigo-500/20 to-transparent rounded-sm opacity-0 group-focus-within:opacity-100 transition-opacity blur-sm" />
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  className="relative w-full h-80 bg-black/60 border border-white/10 p-5 font-mono text-xs focus:border-indigo-500/40 outline-none transition-all resize-none text-indigo-100/80 backdrop-blur-sm"
                  spellCheck={false}
                />
              </div>
            </div>

            <button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full py-5 bg-gradient-to-r from-indigo-600 to-indigo-800 hover:from-indigo-500 hover:to-indigo-700 disabled:opacity-30 disabled:cursor-not-allowed text-white uppercase tracking-[0.2em] text-[10px] font-bold transition-all shadow-2xl shadow-indigo-500/10 rounded-sm flex items-center justify-center gap-3 active:scale-[0.98]"
            >
              {loading ? <RefreshCw className="animate-spin" size={14} /> : <Send size={14} className="group-hover:translate-x-1 transition-transform" />}
              Launch Processor
            </button>
            
            {error && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-4 bg-red-500/5 border border-red-500/20 flex items-start gap-3 rounded-sm"
              >
                <AlertCircle size={16} className="text-red-500 shrink-0 mt-0.5" />
                <p className="text-[11px] text-red-200/60 font-light tracking-wide italic">{error}</p>
              </motion.div>
            )}
          </div>

          {response && (
            <div className="pt-10 border-t border-white/5 space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-1000">
              <div className="grid grid-cols-2 gap-8">
                <div className="group bg-white/[0.02] p-5 border border-white/5 rounded-lg hover:bg-white/[0.04] transition-all">
                  <div className="text-[10px] uppercase tracking-[0.2em] text-white/30 mb-3 group-hover:text-cyan-400 transition-colors flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 shadow-[0_0_8px_rgba(34,211,238,0.6)]" />
                    Trees Identified
                  </div>
                  <div className="text-4xl font-serif bg-clip-text text-transparent bg-gradient-to-r from-white to-white/30 font-bold">{response.summary.total_trees}</div>
                </div>
                <div className="group bg-white/[0.02] p-5 border border-white/5 rounded-lg hover:bg-white/[0.04] transition-all">
                  <div className="text-[10px] uppercase tracking-[0.2em] text-white/30 mb-3 group-hover:text-indigo-400 transition-colors flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.6)]" />
                    Cycles Detected
                  </div>
                  <div className="text-4xl font-serif bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-indigo-700 font-bold">{response.summary.total_cycles}</div>
                </div>
              </div>
              <div className="bg-indigo-500/[0.03] border border-indigo-500/10 p-6 rounded-lg group hover:border-indigo-500/30 transition-all">
                <div className="text-[10px] uppercase tracking-[0.3em] text-white/30 mb-4 flex items-center gap-3">
                  <div className="w-8 h-[1px] bg-indigo-500/30" />
                  Primary Structural Root
                </div>
                <div className="text-3xl font-light tracking-widest text-white/90 font-serif">
                  {response.summary.largest_tree_root ? (
                    <span className="italic flex items-center gap-4">
                      <span className="text-indigo-400 font-black not-italic drop-shadow-[0_0_10px_rgba(129,140,248,0.5)]">{response.summary.largest_tree_root}</span>
                      <span className="h-[1px] flex-1 bg-white/5"></span>
                    </span>
                  ) : "None"}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Visualization */}
        <div className="md:col-span-8 lg:col-span-7 p-8 md:p-16 bg-white/[0.01] overflow-y-auto custom-scrollbar">
          {!response && !loading && (
            <div className="h-full flex flex-col items-center justify-center text-center p-16 border border-white/5 bg-white/[0.005]">
              <div className="relative mb-8">
                <div className="absolute inset-0 bg-indigo-500/20 blur-2xl rounded-full" />
                <TreePine size={48} className="text-indigo-500/40 relative z-10" />
              </div>
              <h3 className="text-2xl font-serif font-light text-white/30 italic">Awaiting Telemetry</h3>
              <p className="text-white/10 text-[10px] uppercase tracking-[0.5em] mt-6 leading-loose">
                Submit valid graph relationships <br /> to ignite visualization sequence
              </p>
            </div>
          )}

          {response && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8 }}
              className="space-y-16"
            >
              <div className="space-y-10">
                <div className="flex items-center justify-between border-b border-white/5 pb-4">
                  <h2 className="text-[10px] uppercase tracking-[0.5em] text-white/30 flex items-center gap-4">
                    <span className="w-8 h-[1px] bg-indigo-500/40"></span>
                    Structural Visualization
                  </h2>
                  <div className="px-3 py-1 bg-white/5 rounded-full text-[9px] uppercase tracking-widest text-indigo-400 font-bold">
                    {response.hierarchies.length} Component(s)
                  </div>
                </div>
                
                <div className="space-y-8">
                  {response.hierarchies.map((hier, idx) => (
                    <div key={idx} className="group border-l-2 border-transparent hover:border-indigo-500/30 transition-all duration-500 bg-white/[0.01] last:mb-20">
                      <div className="px-8 py-5 flex items-center justify-between border-b border-white/5 bg-white/[0.01]">
                        <div className="flex items-center gap-5">
                          <div className="w-8 h-8 rounded-full border border-indigo-500/30 flex items-center justify-center font-serif text-indigo-400 italic">
                            {hier.root}
                          </div>
                          <span className="font-serif text-xl italic text-white/80 group-hover:text-indigo-300 transition-colors">
                            Hierarchy System
                          </span>
                          {hier.has_cycle && (
                            <span className="text-[8px] tracking-[0.2em] border border-red-500/20 text-red-400/60 px-2.5 py-1 uppercase font-bold bg-red-500/[0.02]">
                              Cyclic Sequence
                            </span>
                          )}
                        </div>
                        {!hier.has_cycle && (
                          <div className="text-white/20 text-[9px] uppercase tracking-widest bg-white/5 px-3 py-1.5 rounded-sm">
                            Peak Depth <span className="text-indigo-400 ml-2 font-bold">{hier.depth}</span>
                          </div>
                        )}
                      </div>
                      <div className="p-10">
                        {hier.has_cycle ? (
                          <div className="flex items-center gap-4 text-white/20 italic text-xs py-2 bg-white/[0.01] px-4">
                            <Info size={14} className="text-indigo-500/30" />
                            Hierarchical tree rendering disabled for cyclic groups to prevent stack overflow.
                          </div>
                        ) : (
                          Object.entries(hier.tree).map(([name, structure]) => (
                            <TreeNode key={name} name={name} structure={structure} level={0} />
                          ))
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-16 pt-12 border-t border-white/5 pb-20">
                <div className="space-y-6">
                  <h3 className="text-[9px] uppercase tracking-[0.3em] text-red-400/50 flex items-center gap-3">
                    <div className="w-1.5 h-[1px] bg-red-400/40"></div>
                    Anomalous Entries
                  </h3>
                  <div className="space-y-3">
                    {response.invalid_entries.length > 0 ? (
                      response.invalid_entries.map((req, i) => (
                        <div key={i} className="text-[10px] font-mono text-red-200/30 bg-red-500/[0.02] px-4 py-3 border-l border-red-500/10 italic">
                          {req}
                        </div>
                      ))
                    ) : (
                      <p className="text-[10px] text-white/10 uppercase tracking-widest italic pt-2 pl-4">Zero Deviations Detected</p>
                    )}
                  </div>
                </div>

                <div className="space-y-6">
                  <h3 className="text-[9px] uppercase tracking-[0.3em] text-indigo-400/50 flex items-center gap-3">
                    <div className="w-1.5 h-[1px] bg-indigo-400/40"></div>
                    Redundancy Buffer
                  </h3>
                  <div className="space-y-3">
                    {response.duplicate_edges.length > 0 ? (
                      response.duplicate_edges.map((dup, i) => (
                        <div key={i} className="text-[10px] font-mono text-white/20 bg-white/[0.01] px-4 py-3 border-l border-indigo-500/10">
                          {dup}
                        </div>
                      ))
                    ) : (
                      <p className="text-[10px] text-white/10 uppercase tracking-widest italic pt-2 pl-4">No Repeated Vectors</p>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </main>

      {/* Footer Section */}
      <footer className="p-8 bg-[#040405] border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6 relative z-10">
        <div className="flex items-center gap-10">
          <div className="text-[9px] uppercase tracking-[0.3em] text-white/20 italic font-medium">
            SRM-FS Assessment Protocol
          </div>
          <div className="w-[1px] h-3 bg-white/5 hidden md:block"></div>
          {response && (
            <div className="text-[9px] uppercase tracking-[0.4em] text-indigo-400/50 font-bold">
              AUTH_TOKEN: <span className="text-white/40 ml-2 tracking-normal font-mono">{response.user_id.split('_').pop()}</span>
            </div>
          )}
        </div>
        <div className="text-[10px] text-white/10 uppercase tracking-[0.2em] font-light">
          &copy; 2026 SRM University &bull; Bajaj Finserv Health
        </div>
      </footer>
    </div>

  );
}

