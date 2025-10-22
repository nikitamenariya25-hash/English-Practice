import React, { useEffect, useState } from 'react';

// Short, silent, valid audio files to avoid console errors if real sounds can't be fetched or are too large.
const clappingSound = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABgAAABkYXRhAgAAAAEA";
const cheeringSound = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABgAAABkYXRhAgAAAAEA";

const congratulatoryMessages = [
    "Outstanding! You nailed it 🔥 Hurrreee! Yehhh!",
    "Perfect score! Keep shining 🌟 Hurrreee! Yehhh!",
    "Bravo! 100% achievement 👏🎉 Hurrreee! Yehhh!"
];

interface CelebrationProps {
  onComplete: () => void;
}

const Celebration: React.FC<CelebrationProps> = ({ onComplete }) => {
    const [message] = useState(() => congratulatoryMessages[Math.floor(Math.random() * congratulatoryMessages.length)]);

    useEffect(() => {
        // Sounds can be blocked by browsers. Attempt to play and catch errors silently.
        const clapAudio = new Audio(clappingSound);
        const cheerAudio = new Audio(cheeringSound);
        
        clapAudio.play().catch(e => console.error("Audio play failed:", e));
        const cheerTimeout = setTimeout(() => {
            cheerAudio.play().catch(e => console.error("Audio play failed:", e));
        }, 500);

        const timer = setTimeout(() => {
            onComplete();
        }, 6000); // 6 seconds celebration

        return () => {
            clearTimeout(timer);
            clearTimeout(cheerTimeout);
        }
    }, [onComplete]);

    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 animate-fade-in">
            <style>
                {`
                @keyframes confetti-fall {
                    0% { transform: translateY(-10vh) rotate(0deg); opacity: 1; }
                    100% { transform: translateY(110vh) rotate(720deg); opacity: 0; }
                }
                .confetti {
                    position: absolute;
                    top: 0;
                    width: 10px;
                    height: 20px;
                    animation-name: confetti-fall;
                    animation-timing-function: linear;
                    animation-iteration-count: infinite;
                }
                .text-shadow-lg {
                    text-shadow: 2px 2px 4px rgba(0,0,0,0.4);
                }
                `}
            </style>
            <div className="relative w-full h-full overflow-hidden pointer-events-none">
                 {/* Confetti */}
                {Array.from({ length: 150 }).map((_, i) => {
                    const colors = ['#f43f5e', '#facc15', '#4ade80', '#60a5fa', '#a78bfa'];
                    const style = {
                        left: `${Math.random() * 100}%`,
                        animationDuration: `${Math.random() * 3 + 4}s`, // 4 to 7 seconds
                        animationDelay: `${Math.random() * 5}s`,
                        backgroundColor: colors[i % colors.length],
                        transform: `rotate(${Math.random() * 360}deg)`,
                    };
                    return <div key={i} className="confetti" style={style}></div>;
                })}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
                    <div className="text-8xl mb-4 animate-bounce">🏆</div>
                    <h2 className="text-4xl md:text-5xl font-bold text-white text-shadow-lg">{message}</h2>
                </div>
            </div>
        </div>
    );
};

export default Celebration;
