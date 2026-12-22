import React from 'react';
import { GitHubIcon, LinkedInIcon, EmailIcon } from './Icons';
import { sanitizeExternalUrl, sanitizeEmail } from '../utils/sanitize';

export default function Footer() {
  const rawLinkedIn = import.meta.env.VITE_LINKEDIN_URL as string | undefined;
  const linkedInUrl = rawLinkedIn ? sanitizeExternalUrl(rawLinkedIn, '') : '';
  const contactEmail = sanitizeEmail(
    import.meta.env.VITE_CONTACT_EMAIL as string | undefined,
    'matthew.chong.dev@gmail.com'
  );

  return (
    <footer className="relative bg-[#030304] border-t border-white/10 pt-16 pb-12 px-6 overflow-hidden select-none">
      <div className="relative z-10 max-w-7xl mx-auto space-y-12">
        {/* Behance-Inspired Clean Multi-Column Directory */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 text-sm">
          {/* Brand & Bio Column */}
          <div className="md:col-span-4 space-y-3">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-white text-black font-semibold text-xs flex items-center justify-center">
                M
              </span>
              <span className="font-display font-semibold text-white tracking-wider text-base">
                MATTHEW
              </span>
            </div>
            <p className="text-zinc-400 text-xs sm:text-sm max-w-sm leading-relaxed">
              College student pursuing Data Science and Artificial Intelligence at the Hong Kong Polytechnic University. Building intelligent hardware, autonomous systems, and interactive software.
            </p>
          </div>

          {/* Column 1: Navigation */}
          <div className="md:col-span-2 space-y-3">
            <div className="font-semibold text-white tracking-wide text-xs uppercase">
              Navigation
            </div>
            <ul className="space-y-1 text-xs text-zinc-400">
              <li>
                <a href="#hero" className="min-h-[44px] sm:min-h-0 py-2 sm:py-1 inline-flex items-center hover:text-white transition-colors">
                  About Me
                </a>
              </li>
              <li>
                <a href="#projects" className="min-h-[44px] sm:min-h-0 py-2 sm:py-1 inline-flex items-center hover:text-white transition-colors">
                  Personal Projects
                </a>
              </li>
              <li>
                <a href="#contact" className="min-h-[44px] sm:min-h-0 py-2 sm:py-1 inline-flex items-center hover:text-white transition-colors">
                  Contact Me
                </a>
              </li>
            </ul>
          </div>

          {/* Column 2: Featured Projects */}
          <div className="md:col-span-4 space-y-3">
            <div className="font-semibold text-white tracking-wide text-xs uppercase">
              Featured Projects
            </div>
            <ul className="space-y-2.5 text-xs text-zinc-400">
              <li>
                <a
                  href="https://matthewchongg.github.io/loopday/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors block"
                >
                  <span className="text-zinc-200 font-medium">LoopDay</span>
                  <span className="text-zinc-500 block text-[11px] mt-0.5">
                    AI Academic Assistant &amp; Workspace Add-on
                  </span>
                </a>
              </li>
              <li>
                <a
                  href="https://matthewchongg.github.io/friendly-feud/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors block"
                >
                  <span className="text-zinc-200 font-medium">Friendly-Feud</span>
                  <span className="text-zinc-500 block text-[11px] mt-0.5">
                    Family Feud Trivia Arena Recreation
                  </span>
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Connect / Social */}
          <div className="md:col-span-2 space-y-3">
            <div className="font-semibold text-white tracking-wide text-xs uppercase">
              Connect
            </div>
            <ul className="space-y-1 text-xs text-zinc-400">
              <li>
                <a
                  href="https://github.com/matthewchongg"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] sm:min-h-0 py-2 sm:py-1 hover:text-white transition-colors inline-flex items-center gap-2"
                >
                  <GitHubIcon className="w-3.5 h-3.5" />
                  <span>GitHub</span>
                </a>
              </li>
              <li>
                {linkedInUrl ? (
                  <a
                    href={linkedInUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] sm:min-h-0 py-2 sm:py-1 hover:text-white transition-colors inline-flex items-center gap-2"
                  >
                    <LinkedInIcon className="w-3.5 h-3.5" />
                    <span>LinkedIn</span>
                  </a>
                ) : (
                  <span
                    aria-disabled="true"
                    className="min-h-[44px] sm:min-h-0 py-2 sm:py-1 text-zinc-500 inline-flex items-center gap-2 cursor-default"
                  >
                    <LinkedInIcon className="w-3.5 h-3.5" />
                    <span>LinkedIn</span>
                    <span className="font-mono text-[9px] uppercase px-1.5 py-0.5 rounded bg-zinc-800/80 border border-zinc-700 text-zinc-400">
                      WIP
                    </span>
                  </span>
                )}
              </li>
              <li>
                <a
                  href={`mailto:${contactEmail}`}
                  className="min-h-[44px] sm:min-h-0 py-2 sm:py-1 hover:text-white transition-colors inline-flex items-center gap-2"
                >
                  <EmailIcon className="w-3.5 h-3.5" />
                  <span>Email</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Clean Bottom Copyright Bar */}
        <div className="pt-8 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <div>
            © {new Date().getFullYear()} Matthew. All rights reserved.
          </div>
          <div className="text-zinc-500 text-[11px]">
            Designed &amp; Built with React &amp; Three.js
          </div>
        </div>
      </div>
    </footer>
  );
}
