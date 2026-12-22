import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { GitHubIcon, LinkedInIcon, EmailIcon, ArrowUpRightIcon } from './Icons';
import { sanitizeExternalUrl, sanitizeEmail, stripControlChars } from '../utils/sanitize';

interface SocialLinkProps {
  href: string;
  label: string;
  handle: string;
  children: React.ReactNode;
}

function SocialIconLink({ href, label, handle, children }: SocialLinkProps) {
  return (
    <a
      href={href}
      target={href.startsWith('http') ? '_blank' : undefined}
      rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
      aria-label={label}
      className="group flex items-center justify-between p-4 rounded-xl bg-charcoal-900/80 border border-white/10 hover:border-white/40 hover:bg-charcoal-800 transition-all"
    >
      <div className="flex items-center gap-3.5">
        <div className="w-10 h-10 rounded-lg bg-white/[0.05] border border-white/10 flex items-center justify-center text-zinc-300 group-hover:bg-white group-hover:text-black transition-colors">
          {children}
        </div>
        <div>
          <div className="font-display text-sm font-medium text-white">
            {label}
          </div>
          <div className="font-mono text-xs text-zinc-500 group-hover:text-zinc-300 transition-colors">
            {handle}
          </div>
        </div>
      </div>
      <ArrowUpRightIcon className="w-4 h-4 text-zinc-500 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
    </a>
  );
}

export default function Contact() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'IDLE' | 'TRANSMITTING' | 'SENT'>('IDLE');

  const rawLinkedIn = import.meta.env.VITE_LINKEDIN_URL as string | undefined;
  const linkedInUrl = rawLinkedIn ? sanitizeExternalUrl(rawLinkedIn, '') : '';
  const contactEmail = sanitizeEmail(
    import.meta.env.VITE_CONTACT_EMAIL as string | undefined,
    'matthew.chong.dev@gmail.com'
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const safeName = stripControlChars(name, 100);
    const safeEmail = stripControlChars(email, 150);
    const safeMessage = message.trim().slice(0, 2000);
    if (!safeName || !safeEmail || !safeMessage) return;

    setStatus('TRANSMITTING');
    const subject = encodeURIComponent(`Portfolio Inquiry from ${safeName}`);
    const body = encodeURIComponent(
      `Name: ${safeName}\nEmail: ${safeEmail}\n\nMessage:\n${safeMessage}`
    );
    window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`;

    setTimeout(() => {
      setStatus('SENT');
      setName('');
      setEmail('');
      setMessage('');
      setTimeout(() => setStatus('IDLE'), 4000);
    }, 650);
  };

  return (
    <section
      id="contact"
      className="relative bg-[#040405] border-t border-white/10 pt-24 pb-16 px-5 sm:px-6 overflow-hidden scroll-mt-16"
    >
      {/* Atmospheric Glow */}
      <div
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[820px] h-[340px] rounded-full pointer-events-none blur-[140px]"
        style={{
          background:
            'radial-gradient(circle, rgba(255,255,255,0.06) 0%, rgba(161,161,170,0.015) 65%, transparent 100%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Contact Info & Channels */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-3">
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white">
                Contact Me!
              </h2>
              <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
                Open for collaborations in intelligent hardware, robotics firmware, autonomous systems, and Data Science &amp; AI research at HKPolyU.
              </p>
            </div>

            {/* Direct Channels */}
            <div className="space-y-3">
              <div className="font-mono text-[11px] text-zinc-500 uppercase tracking-widest">
                DIRECT CHANNELS
              </div>
              <div className="grid grid-cols-1 gap-3">
                <SocialIconLink
                  href="https://github.com/matthewchongg"
                  label="GitHub"
                  handle="github.com/matthewchongg"
                >
                  <GitHubIcon className="w-5 h-5" />
                </SocialIconLink>

                {linkedInUrl ? (
                  <SocialIconLink
                    href={linkedInUrl}
                    label="LinkedIn"
                    handle={linkedInUrl.replace(/^https?:\/\/(www\.)?/, '')}
                  >
                    <LinkedInIcon className="w-5 h-5" />
                  </SocialIconLink>
                ) : (
                  <div
                    aria-disabled="true"
                    className="flex items-center justify-between p-4 rounded-xl bg-charcoal-900/50 border border-white/[0.07] opacity-70 cursor-default select-none"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-10 h-10 rounded-lg bg-white/[0.04] border border-white/10 flex items-center justify-center text-zinc-500">
                        <LinkedInIcon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-display text-sm font-medium text-zinc-300">
                          LinkedIn
                        </div>
                        <div className="font-mono text-xs text-zinc-500">
                          Profile in progress
                        </div>
                      </div>
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded border border-zinc-700 bg-zinc-800/70 text-zinc-400">
                      WIP
                    </span>
                  </div>
                )}

                <SocialIconLink
                  href={`mailto:${contactEmail}`}
                  label="Electronic Mail"
                  handle={contactEmail}
                >
                  <EmailIcon className="w-5 h-5" />
                </SocialIconLink>
              </div>
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7 p-5 sm:p-8 lg:p-10 rounded-2xl bg-charcoal-900/80 border border-white/15 shadow-hardware backdrop-blur-xl relative"
          >
            {/* Corner Brackets */}
            <span className="absolute top-3 left-3 w-2.5 h-2.5 border-t border-l border-white/40" />
            <span className="absolute top-3 right-3 w-2.5 h-2.5 border-t border-r border-white/40" />
            <span className="absolute bottom-3 left-3 w-2.5 h-2.5 border-b border-l border-white/40" />
            <span className="absolute bottom-3 right-3 w-2.5 h-2.5 border-b border-r border-white/40" />

            <div className="flex flex-wrap items-center justify-between gap-2 mb-6 sm:mb-8 pb-4 border-b border-white/10">
              <div className="min-w-0">
                <h3 className="font-display text-xl font-semibold text-white tracking-wide uppercase">
                  Contact Form
                </h3>
                <p className="font-mono text-xs text-zinc-500 mt-0.5 break-all">
                  PACKET_TRANSMISSION // {contactEmail}
                </p>
              </div>
              <span className="font-mono text-[11px] px-2.5 py-1 rounded bg-white/[0.06] border border-white/10 text-zinc-300 shrink-0">
                {status === 'SENT'
                  ? 'ACK_RECEIVED'
                  : status === 'TRANSMITTING'
                  ? 'SENDING...'
                  : 'READY'}
              </span>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Name Input */}
              <div className="space-y-2">
                <label
                  htmlFor="contact-name"
                  className="block font-mono text-xs uppercase tracking-wider text-zinc-400"
                >
                  01. Name <span className="text-white">*</span>
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  maxLength={100}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name or organization"
                  className="w-full bg-transparent border-b border-white/20 focus:border-white py-3 text-sm text-white placeholder:text-zinc-600 focus:outline-none transition-colors"
                />
              </div>

              {/* Email Input */}
              <div className="space-y-2">
                <label
                  htmlFor="contact-email"
                  className="block font-mono text-xs uppercase tracking-wider text-zinc-400"
                >
                  02. Email <span className="text-white">*</span>
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  maxLength={150}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@domain.com"
                  className="w-full bg-transparent border-b border-white/20 focus:border-white py-3 text-sm text-white placeholder:text-zinc-600 focus:outline-none transition-colors"
                />
              </div>

              {/* Message Input */}
              <div className="space-y-2">
                <label
                  htmlFor="contact-message"
                  className="block font-mono text-xs uppercase tracking-wider text-zinc-400"
                >
                  03. Message <span className="text-white">*</span>
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  required
                  maxLength={2000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Specify hardware architecture, research inquiry, or project scope..."
                  className="w-full bg-transparent border-b border-white/20 focus:border-white py-3 text-sm text-white placeholder:text-zinc-600 focus:outline-none transition-colors resize-none"
                />
              </div>

              {/* Live Payload Preview & Submit Button */}
              <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="font-mono text-[11px] text-zinc-500">
                  PAYLOAD_BYTES: {name.length + email.length + message.length}B
                </div>

                <button
                  type="submit"
                  disabled={status === 'TRANSMITTING'}
                  className="min-h-[44px] inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-white text-black font-mono text-xs font-semibold uppercase tracking-widest hover:bg-zinc-200 transition-all shadow-[0_0_25px_rgba(255,255,255,0.2)] disabled:opacity-50 cursor-pointer"
                >
                  <span>
                    {status === 'SENT'
                      ? 'TRANSMISSION COMPLETE ✓'
                      : status === 'TRANSMITTING'
                      ? 'TRANSMITTING...'
                      : 'SEND MESSAGE →'}
                  </span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
