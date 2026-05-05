import React from 'react';

const InstructionNote = ({ 
  title = "Website Instructions", 
  instructions = [],
  className = "",
  icon = "fas fa-info-circle"
}) => {
  return (
    <div className={`bg-emerald-500/10 border border-emerald-200 rounded-lg p-4 mb-2 ${className}`}>
      <div className="flex items-start space-x-3">
        <i className={`${icon} text-emerald-600 mt-1`}></i>
        <div className="flex-1">
          <h4 className="text-emerald-800 font-semibold mb-2">{title}</h4>
          {instructions.length > 0 ? (
            <ul className="text-emerald-700 space-y-1 text-sm">
              {instructions.map((instruction, index) => (
                <li key={index} className="flex items-start">
                  <span className="text-emerald-500 mr-2">•</span>
                  <span>{instruction}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-emerald-700 text-sm">No instructions available.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default InstructionNote;
