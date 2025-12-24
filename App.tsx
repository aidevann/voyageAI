
import React, { useState, useEffect, useMemo } from 'react';
import { TravelPreferences, TravelResponse } from './types';
import { generateTravelPlan } from './services/gemini';
import PlannerForm from './components/PlannerForm';
import GroundingLinks from './components/GroundingLinks';
import { parse } from 'marked';

const App: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TravelResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | undefined>();

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          });
        },
        () => console.log("Location access denied. Planning will proceed with general city data.")
      );
    }
  }, []);

  const handlePlanSubmit = async (prefs: TravelPreferences) => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const plan = await generateTravelPlan(prefs, userLocation);
      setResult(plan);
      
      // Auto-scroll on small devices
      if (window.innerWidth < 1024) {
        setTimeout(() => {
          document.getElementById('itinerary-view')?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    } catch (err: any) {
      setError(err.message || "Something went wrong while planning your trip.");
    } finally {
      setLoading(false);
    }
  };

  const itineraryHtml = useMemo(() => {
    if (!result?.itinerary) return '';
    return parse(result.itinerary);
  }, [result?.itinerary]);

  return (
    <div className="min-h-screen flex flex-col selection:bg-indigo-100">
      {/* Dynamic Header */}
      <header className="sticky top-0 z-50 glass-panel border-b border-slate-200/60 py-4 px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3 group cursor-pointer">
            <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/30 group-hover:scale-105 transition-transform">
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>
            </div>
            <div>
              <h1 className="text-xl font-black text-slate-900 tracking-tight leading-none">VoyageAI</h1>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1 inline-block">Plan your escape</span>
            </div>
          </div>
          
          <div className="hidden md:flex items-center gap-8">
            <nav className="flex items-center gap-6 text-sm font-semibold text-slate-500">
              <a href="#" className="hover:text-indigo-600 transition-colors">Destinations</a>
              <a href="#" className="hover:text-indigo-600 transition-colors">Itineraries</a>
              <a href="#" className="hover:text-indigo-600 transition-colors">Pricing</a>
            </nav>
            <button className="px-5 py-2.5 bg-slate-900 text-white text-xs font-bold rounded-xl hover:bg-slate-800 transition-all shadow-md active:scale-95">
              Start Free Trial
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-12">
          
          {/* Settings Sidebar */}
          <aside className="lg:col-span-4 xl:col-span-4">
            <div className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-slate-200/40 border border-slate-100/80 sticky top-28">
              <div className="mb-8">
                <h2 className="text-2xl font-black text-slate-900">Configure Trip</h2>
                <p className="text-sm text-slate-500 mt-1">AI-powered itineraries in seconds.</p>
              </div>
              
              <PlannerForm onSubmit={handlePlanSubmit} isLoading={loading} />
            </div>
          </aside>

          {/* Results View */}
          <section id="itinerary-view" className="lg:col-span-8 xl:col-span-8">
            {error && (
              <div className="mb-6 p-6 bg-rose-50 border border-rose-100 rounded-3xl text-rose-800 flex items-start gap-4 animate-in fade-in zoom-in duration-300">
                <div className="w-10 h-10 bg-rose-100 rounded-xl flex items-center justify-center shrink-0 text-rose-600">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                </div>
                <div>
                  <h4 className="font-bold text-sm uppercase tracking-wider mb-1">Planning Interrupted</h4>
                  <p className="text-sm opacity-90 font-medium">{error}</p>
                </div>
              </div>
            )}

            {!result && !loading && !error && (
              <div className="h-[600px] flex flex-col items-center justify-center text-center px-12 py-20 bg-white/40 border-2 border-dashed border-slate-200/60 rounded-[3rem] transition-all">
                <div className="w-24 h-24 bg-white rounded-3xl shadow-xl shadow-indigo-500/5 flex items-center justify-center mb-8 rotate-3">
                  <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h7"/><path d="m5 15 3-3 8 8"/><path d="m14 9 1 1 3-6"/><circle cx="12" cy="12" r="3"/></svg>
                </div>
                <h3 className="text-3xl font-black text-slate-800 mb-4 tracking-tight">Your Map is Empty</h3>
                <p className="text-slate-500 max-w-sm leading-relaxed font-medium">
                  Enter a destination and select your interests on the left. Gemini 2.5 will browse the web and maps to build your dream itinerary.
                </p>
                <div className="mt-10 flex gap-2">
                  <div className="w-2 h-2 rounded-full bg-slate-200"></div>
                  <div className="w-2 h-2 rounded-full bg-slate-200"></div>
                  <div className="w-2 h-2 rounded-full bg-slate-200"></div>
                </div>
              </div>
            )}

            {loading && (
              <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-slate-100 animate-pulse">
                <div className="h-12 w-3/4 bg-slate-100 rounded-2xl mb-8"></div>
                <div className="space-y-6">
                  <div className="h-4 w-full bg-slate-50 rounded-lg"></div>
                  <div className="h-4 w-5/6 bg-slate-50 rounded-lg"></div>
                  <div className="h-4 w-4/6 bg-slate-50 rounded-lg"></div>
                  <div className="h-40 w-full bg-slate-50 rounded-3xl mt-12"></div>
                </div>
              </div>
            )}

            {result && (
              <div className="animate-in fade-in slide-in-from-bottom-12 duration-1000 ease-out">
                <div className="bg-white p-10 md:p-14 rounded-[3.5rem] shadow-2xl shadow-slate-200/50 border border-slate-100/80">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12 pb-10 border-b border-slate-50">
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <span className="px-3 py-1 bg-indigo-50 text-indigo-600 text-[10px] font-black uppercase tracking-widest rounded-full">Itinerary Complete</span>
                        <span className="w-1 h-1 rounded-full bg-slate-200"></span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Grounded in Live Data</span>
                      </div>
                      <h2 className="text-4xl font-black text-slate-900 tracking-tighter">Your Trip to {result.itinerary.split('\n')[0].replace('#', '').trim() || 'Adventure'}</h2>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button className="p-4 bg-slate-50 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-2xl transition-all border border-transparent hover:border-indigo-100">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                      </button>
                      <button className="p-4 bg-slate-50 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-2xl transition-all border border-transparent hover:border-indigo-100">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>
                      </button>
                    </div>
                  </div>
                  
                  <div 
                    className="prose prose-slate max-w-none"
                    dangerouslySetInnerHTML={{ __html: itineraryHtml }} 
                  />

                  <GroundingLinks links={result.links} />
                </div>
              </div>
            )}
          </section>
        </div>
      </main>

      <footer className="py-12 border-t border-slate-100 bg-white/50 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600">
               <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
            </div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Data Securely Grounded via Google Search & Maps</span>
          </div>
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.2em]">
            © 2024 VoyageAI Travel Studio • Powered by Gemini 2.5
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
