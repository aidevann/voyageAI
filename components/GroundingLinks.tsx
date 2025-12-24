
import React from 'react';
import { GroundingLink } from '../types';

interface GroundingLinksProps {
  links: GroundingLink[];
}

const GroundingLinks: React.FC<GroundingLinksProps> = ({ links }) => {
  if (!links.length) return null;

  // Deduplicate by URI
  const uniqueLinks = Array.from(new Map(links.map(l => [l.uri, l])).values());

  return (
    <div className="mt-12 pt-8 border-t border-slate-100">
      <div className="flex items-center gap-2 mb-6">
        <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-600">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
        </div>
        <h3 className="text-xl font-bold text-slate-900">Locations & References</h3>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {uniqueLinks.map((link, idx) => (
          <a
            key={idx}
            href={link.uri}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center p-4 rounded-2xl bg-slate-50 border border-slate-100 hover:bg-white hover:border-indigo-300 hover:shadow-xl hover:shadow-indigo-500/5 transition-all duration-300"
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mr-4 shrink-0 transition-colors ${
              link.type === 'maps' 
                ? 'bg-rose-50 text-rose-500 group-hover:bg-rose-500 group-hover:text-white' 
                : 'bg-blue-50 text-blue-500 group-hover:bg-blue-500 group-hover:text-white'
            }`}>
              {link.type === 'maps' ? (
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-slate-800 truncate group-hover:text-indigo-600 transition-colors">{link.title}</p>
              <p className="text-xs text-slate-400 font-medium truncate uppercase tracking-tighter mt-0.5">
                {link.type === 'maps' ? 'Google Maps' : new URL(link.uri).hostname.replace('www.', '')}
              </p>
            </div>
            <div className="text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity ml-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
};

export default GroundingLinks;
