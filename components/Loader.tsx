
import React from 'react';

const Loader: React.FC<{ text?: string }> = ({ text = "Generating your exercise..." }) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center">
      <div className="w-16 h-16 border-4 border-blue-400 border-dashed rounded-full animate-spin border-t-transparent"></div>
      <p className="mt-4 text-lg font-semibold text-gray-700">{text} 🤖</p>
    </div>
  );
};

export default Loader;
