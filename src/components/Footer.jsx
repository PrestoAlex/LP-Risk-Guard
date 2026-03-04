import React from 'react';
import { Shield, Github, ExternalLink } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-white/5 bg-surface-950/60 mt-12">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-6">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <Shield size={14} className="text-cyan-400" />
            <span className="text-sm font-semibold text-white/60">
              LP<span className="text-cyan-400"> Risk</span>Guard
            </span>
            <span className="text-xs text-white/20 font-mono">v1.0.0</span>
          </div>

          {/* Links - Centered */}
          <div className="flex-1 flex items-center justify-center">
            <div className="flex items-center gap-4 text-xs text-neon-cyan font-mono">
              <span>Bitcoin L1 · OP_NET</span>
              <span className="text-white/10">|</span>
              <a
                href="https://opnet.org"
                target="_blank"
                rel="noreferrer"
                className="hover:text-cyan-300 transition-colors flex items-center gap-1"
              >
                OP_NET Docs <ExternalLink size={10} />
              </a>
              <a
                href="https://opscan.org"
                target="_blank"
                rel="noreferrer"
                className="hover:text-cyan-300 transition-colors flex items-center gap-1"
              >
                Explorer <ExternalLink size={10} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
