import React from 'react';

const iconProps = {
  className: "w-16 h-16",
  fill: "none",
} as const;

export const Logo: React.FC<{ className?: string }> = ({ className }) => (
    <svg className={className} viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="logoGradient" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="100%" stopColor="#8b5cf6" />
            </linearGradient>
            <linearGradient id="logoAccentGradient" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ec4899" />
                <stop offset="100%" stopColor="#f97316" />
            </linearGradient>
        </defs>
        <path d="M15,85 C15,87.76 17.24,90 20,90 L70,90 C72.76,90 75,87.76 75,85 L75,30 L15,30 L15,85 Z" fill="url(#logoGradient)" transform="rotate(-5, 45, 60)" />
        <path d="M20,10 L80,10 C82.76,10 85,12.24 85,15 L85,70 C85,72.76 82.76,75 80,75 L20,75 C17.24,75 15,72.76 15,70 L15,15 C15,12.24 17.24,10 20,10 Z" fill="white" stroke="url(#logoGradient)" strokeWidth="3" />
        <path d="M30 25 H 70" stroke="#d1d5db" strokeWidth="4" strokeLinecap="round" />
        <path d="M30 38 H 70" stroke="#d1d5db" strokeWidth="4" strokeLinecap="round" />
        <path d="M30 51 H 55" stroke="#d1d5db" strokeWidth="4" strokeLinecap="round" />
        <path d="M75 50 a 15 15 0 1 0 0 30 a 15 15 0 0 0 0-30" fill="url(#logoAccentGradient)" transform="rotate(20, 75, 65)" />
        <path d="M70 60 L 80 65 L 70 70 Z" fill="white"  transform="rotate(20, 75, 65)"/>
    </svg>
);


export const ListeningIcon: React.FC = () => (
  <svg {...iconProps} viewBox="0 0 64 64">
    <path fill="#42A5F5" d="M32 2C15.4 2 2 15.4 2 32s13.4 30 30 30 30-13.4 30-30S48.6 2 32 2z"/>
    <path fill="#1E88E5" d="M51 28c0-10.5-8.5-19-19-19S13 17.5 13 28H7c0-13.8 11.2-25 25-25s25 11.2 25 25h-6z"/>
    <path fill="#FFF" d="M46 32c0-3.3-2.7-6-6-6v12c3.3 0 6-2.7 6-6zM18 32c0 3.3 2.7 6 6 6V26c-3.3 0-6 2.7-6 6z"/>
    <path fill="#E3F2FD" d="M24 26h16v12H24z"/>
    <circle cx="32" cy="32" r="4" fill="#1976D2"/>
  </svg>
);

export const SpeakingIcon: React.FC = () => (
  <svg {...iconProps} viewBox="0 0 64 64">
    <rect width="28" height="44" x="18" y="5" fill="#FF7043" rx="14"/>
    <path fill="#BF360C" d="M32 49c-8.3 0-15-5.8-15-13v-4h30v4c0 7.2-6.7 13-15 13z"/>
    <rect width="12" height="20" x="26" y="44" fill="#FF5722"/>
    <path fill="#BF360C" d="M26 44h6v20h-6z"/>
    <path fill="#FFAB91" d="M24 12h16v4H24zM22 20h20v4H22zM24 28h16v4H24z"/>
    <rect width="44" height="8" x="10" y="56" fill="#455A64" rx="4"/>
  </svg>
);

export const WritingIcon: React.FC = () => (
  <svg {...iconProps} viewBox="0 0 64 64">
    <path fill="#66BB6A" d="M57.2 9.9l-6.1-6.1c-1.6-1.6-4.1-1.6-5.7 0L10.8 38.4c-.4.4-.6.9-.7 1.4l-3.3 16.5c-.3 1.3.9 2.5 2.2 2.2l16.5-3.3c.5-.1 1-.3 1.4-.7L57.2 15.5c1.6-1.5 1.6-4.1 0-5.6z"/>
    <path fill="#4CAF50" d="M45.4 4.5L10.8 39.1c-.4.4-.6.9-.7 1.4l-3.3 16.5c-.3 1.3.9 2.5 2.2 2.2l16.5-3.3c.5-.1 1-.3 1.4-.7L57.2 15.5c-7.8-8.2-11.8-11-11.8-11z"/>
    <path fill="#FB8C00" d="M42.2 6.1L57 20.8l-8.5 8.5L33.7 14.6z"/>
    <path fill="#2E7D32" d="M8.2 55.8l-1.4-1.4 3-15.1 13.5 13.5-15.1 3z"/>
  </svg>
);

export const VocabularyIcon: React.FC = () => (
  <svg {...iconProps} viewBox="0 0 64 64">
    <rect width="48" height="56" x="8" y="4" fill="#7E57C2" rx="4"/>
    <rect width="40" height="48" x="12" y="8" fill="#EDE7F6" rx="2"/>
    <path fill="#5E35B1" d="M52 4H12c-2.2 0-4 1.8-4 4v48c0 2.2 1.8 4 4 4h40V4z"/>
    <rect width="12" height="4" x="18" y="16" fill="#B39DDB"/>
    <rect width="28" height="4" x="18" y="26" fill="#D1C4E9"/>
    <rect width="28" height="4" x="18" y="36" fill="#D1C4E9"/>
    <rect width="20" height="4" x="18" y="46" fill="#D1C4E9"/>
  </svg>
);

export const GrammarIcon: React.FC = () => (
  <svg {...iconProps} viewBox="0 0 64 64">
    <path fill="#FFEE58" d="M12 2h36c2.2 0 4 1.8 4 4v52c0 2.2-1.8 4-4 4H16c-2.2 0-4-1.8-4-4V6c0-2.2 1.8-4 4-4z"/>
    <path fill="#FDD835" d="M48 2H16c-2.2 0-4 1.8-4 4v52c0 2.2 1.8 4 4 4h32V2z"/>
    <path fill="#212121" opacity=".2" d="M18 12h28v4H18zM18 22h28v4H18zM18 32h28v4H18zM18 42h20v4H18z"/>
    <path fill="#4CAF50" d="M18 52l8-8 4 4L46 32l-4-4-12 12-4-4-8 8z"/>
  </svg>
);

export const ReadingIcon: React.FC = () => (
  <svg {...iconProps} viewBox="0 0 64 64">
    <path fill="#5C6BC0" d="M58 8H6c-2.2 0-4 1.8-4 4v40c0 2.2 1.8 4 4 4h52c2.2 0 4-1.8 4-4V12c0-2.2-1.8-4-4-4z"/>
    <path fill="#3F51B5" d="M32 8h26c2.2 0 4 1.8 4 4v40c0 2.2-1.8 4-4 4H32V8z"/>
    <path fill="#FFF" d="M12 18h16v4H12zm0 10h16v4H12zm0 10h12v4h-12zM36 18h16v4H36zm0 10h16v4H36zm0 10h12v4h-12z"/>
    <path fill="#C5CAE9" d="M30 8v48c0 .6.4 1 1 1h2c.6 0 1-.4 1-1V8c0-.6-.4-1-1-1h-2c-.6 0-1 .4-1 1z"/>
  </svg>
);

export const TestIcon: React.FC = () => (
  <svg {...iconProps} viewBox="0 0 64 64">
    <path fill="#EC407A" d="M50 2H14c-2.2 0-4 1.8-4 4v52c0 2.2 1.8 4 4 4h36c2.2 0 4-1.8 4-4V6c0-2.2-1.8-4-4-4z"/>
    <path fill="#D81B60" d="M50 2H22v60h28c2.2 0 4-1.8 4-4V6c0-2.2-1.8-4-4-4z"/>
    <circle cx="32" cy="14" r="6" fill="#F8BBD0"/>
    <path fill="#FFF" d="M22 28h20v4H22zM22 38h20v4H22zM22 48h12v4H22z"/>
    <path fill="#F48FB1" d="M30 11.1L32 14l2-2.9L36.9 13l-1.5-3.3L38 8l-3.3-.4L32 5l-2.7 2.6L26 8l2.6 1.7L27.1 13z"/>
  </svg>
);

export const ProgressIcon: React.FC = () => (
  <svg {...iconProps} viewBox="0 0 64 64">
    <rect width="10" height="40" x="6" y="18" fill="#00ACC1" rx="2"/>
    <rect width="10" height="28" x="20" y="30" fill="#26C6DA" rx="2"/>
    <rect width="10" height="48" x="34" y="10" fill="#4DD0E1" rx="2"/>
    <rect width="10" height="36" x="48" y="22" fill="#80DEEA" rx="2"/>
    <path fill="#455A64" d="M4 58h56v4H4z"/>
  </svg>
);


export const BackIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <polyline points="15 18 9 12 15 6"></polyline>
    </svg>
);

export const PlayIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <polygon points="5 3 19 12 5 21 5 3"></polygon>
    </svg>
);

export const MicIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line>
    </svg>
);

export const EyeIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path>
        <circle cx="12" cy="12" r="3"></circle>
    </svg>
);

export const EyeOffIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"></path>
        <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"></path>
        <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"></path>
        <line x1="2" x2="22" y1="2" y2="22"></line>
    </svg>
);

export const TrashIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <polyline points="3 6 5 6 21 6"></polyline>
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
        <line x1="10" y1="11" x2="10" y2="17"></line>
        <line x1="14" y1="11" x2="14" y2="17"></line>
    </svg>
);

export const ChatIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
    </svg>
);