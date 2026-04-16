/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { History, Delete, Settings, Smartphone, Monitor } from 'lucide-react';

type Operation = '+' | '-' | '×' | '÷' | null;

export default function App() {
  const [display, setDisplay] = useState('0');
  const [prevValue, setPrevValue] = useState<number | null>(null);
  const [operation, setOperation] = useState<Operation>(null);
  const [waitingForOperand, setWaitingForOperand] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [viewMode, setViewMode] = useState<'mobile' | 'full'>('mobile');

  const handleDigit = (digit: string) => {
    if (waitingForOperand) {
      setDisplay(digit);
      setWaitingForOperand(false);
    } else {
      setDisplay(display === '0' ? digit : display + digit);
    }
  };

  const handleDecimal = () => {
    if (waitingForOperand) {
      setDisplay('0.');
      setWaitingForOperand(false);
    } else if (!display.includes('.')) {
      setDisplay(display + '.');
    }
  };

  const handleClear = () => {
    setDisplay('0');
    setPrevValue(null);
    setOperation(null);
    setWaitingForOperand(false);
  };

  const handleToggleSign = () => {
    const value = parseFloat(display);
    setDisplay((value * -1).toString());
  };

  const handlePercentage = () => {
    const value = parseFloat(display);
    setDisplay((value / 100).toString());
  };

  const performCalculation = (nextValue: number) => {
    if (prevValue === null || operation === null) return nextValue;

    switch (operation) {
      case '+': return prevValue + nextValue;
      case '-': return prevValue - nextValue;
      case '×': return prevValue * nextValue;
      case '÷': return prevValue / nextValue;
      default: return nextValue;
    }
  };

  const handleOperation = (nextOperation: Operation) => {
    const inputValue = parseFloat(display);

    if (prevValue === null) {
      setPrevValue(inputValue);
    } else if (operation) {
      const result = performCalculation(inputValue);
      setPrevValue(result);
      setDisplay(String(result));
    }

    setWaitingForOperand(true);
    setOperation(nextOperation);
  };

  const handleEquals = () => {
    const inputValue = parseFloat(display);

    if (prevValue !== null && operation !== null) {
      const result = performCalculation(inputValue);
      const historyItem = `${prevValue} ${operation} ${inputValue} = ${result}`;
      setHistory([historyItem, ...history.slice(0, 19)]);
      
      setDisplay(String(result));
      setPrevValue(null);
      setOperation(null);
      setWaitingForOperand(true);
    }
  };

  const formatDisplay = (val: string) => {
    if (val === 'NaN') return 'Error';
    if (val === 'Infinity') return 'Error';
    
    const parts = val.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
  };

  // Keyboard support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') handleDigit(e.key);
      if (e.key === '.') handleDecimal();
      if (e.key === 'Enter' || e.key === '=') handleEquals();
      if (e.key === 'Backspace') {
        if (display.length > 1) setDisplay(display.slice(0, -1));
        else setDisplay('0');
      }
      if (e.key === 'Escape') handleClear();
      if (e.key === '+') handleOperation('+');
      if (e.key === '-') handleOperation('-');
      if (e.key === '*') handleOperation('×');
      if (e.key === '/') handleOperation('÷');
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [display, prevValue, operation, waitingForOperand]);

  const Button = ({ 
    label, 
    onClick, 
    className = "", 
    variant = "gray",
    wide = false 
  }: { 
    label: string | ReactNode, 
    onClick: () => void, 
    className?: string,
    variant?: "gray" | "lightGray" | "orange",
    wide?: boolean
  }) => {
    const variants = {
      gray: "bg-[#F2F4F7] text-[#1A1A1D]",
      lightGray: "bg-[#F2F4F7] text-[#4D7CFE]",
      orange: "bg-[#FF5C00] text-white"
    };

    return (
      <motion.button
        whileTap={{ scale: 0.92, opacity: 0.8 }}
        onClick={onClick}
        className={`
          flex items-center justify-center rounded-full text-2xl font-semibold transition-colors
          ${variants[variant]}
          ${wide ? "col-span-2 aspect-[2/1] !justify-start pl-8 rounded-[40px]" : "aspect-square"}
          ${className}
        `}
      >
        {label}
      </motion.button>
    );
  };

  return (
    <div className="min-h-screen bg-[#F8F9FE] flex flex-col items-center justify-center p-4">
      {/* View Mode Toggle */}
      <div className="fixed top-6 right-6 flex gap-2 bg-white p-1 rounded-full border border-black/5 shadow-sm z-50">
        <button 
          onClick={() => setViewMode('mobile')}
          className={`p-2 rounded-full transition-all ${viewMode === 'mobile' ? 'bg-[#4D7CFE] text-white' : 'text-black/40 hover:text-black'}`}
        >
          <Smartphone size={20} />
        </button>
        <button 
          onClick={() => setViewMode('full')}
          className={`p-2 rounded-full transition-all ${viewMode === 'full' ? 'bg-[#4D7CFE] text-white' : 'text-black/40 hover:text-black'}`}
        >
          <Monitor size={20} />
        </button>
      </div>

      {/* Main Container */}
      <div className={`
        relative bg-white overflow-hidden transition-all duration-500 ease-in-out
        ${viewMode === 'mobile' 
          ? 'w-[360px] h-[700px] rounded-[48px] border-[12px] border-black shadow-[0_20px_40px_rgba(0,0,0,0.08)]' 
          : 'w-full max-w-4xl h-[80vh] rounded-3xl border border-black/5 shadow-lg'}
      `}>
        
        {/* Notch */}
        {viewMode === 'mobile' && (
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[140px] h-[28px] bg-black rounded-b-[18px] z-40" />
        )}

        <div className="h-full flex flex-col p-6 pt-12">
          {/* Header Actions */}
          <div className="flex justify-between items-center mb-4">
            <button 
              onClick={() => setShowHistory(!showHistory)}
              className="p-2 text-[#8E9199] hover:text-[#1A1A1D] transition-colors"
            >
              <History size={24} />
            </button>
            <div className="flex gap-4">
              <Settings size={20} className="text-[#8E9199]/40" />
            </div>
          </div>

          {/* Display Area */}
          <div className="flex-1 flex flex-col justify-end items-end pb-8 px-2">
            <AnimatePresence mode="wait">
              {operation && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="text-xl text-[#8E9199] font-medium mb-2"
                >
                  {prevValue} {operation}
                </motion.div>
              )}
            </AnimatePresence>
            <motion.div 
              key={display}
              initial={{ opacity: 0.8, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className={`
                text-[#1A1A1D] font-light tracking-tight text-right w-full break-all
                ${display.length > 9 ? 'text-4xl' : display.length > 6 ? 'text-6xl' : 'text-7xl'}
              `}
            >
              {formatDisplay(display)}
            </motion.div>
          </div>

          {/* Keypad */}
          <div className="grid grid-cols-4 gap-3 mb-4">
            <Button label="C" variant="lightGray" onClick={handleClear} />
            <Button label="±" variant="lightGray" onClick={handleToggleSign} />
            <Button label="%" variant="lightGray" onClick={handlePercentage} />
            <Button label="÷" variant="orange" onClick={() => handleOperation('÷')} className={operation === '÷' ? 'ring-4 ring-[#FF5C00]/20' : ''} />

            <Button label="7" onClick={() => handleDigit('7')} />
            <Button label="8" onClick={() => handleDigit('8')} />
            <Button label="9" onClick={() => handleDigit('9')} />
            <Button label="×" variant="orange" onClick={() => handleOperation('×')} className={operation === '×' ? 'ring-4 ring-[#FF5C00]/20' : ''} />

            <Button label="4" onClick={() => handleDigit('4')} />
            <Button label="5" onClick={() => handleDigit('5')} />
            <Button label="6" onClick={() => handleDigit('6')} />
            <Button label="−" variant="orange" onClick={() => handleOperation('-')} className={operation === '-' ? 'ring-4 ring-[#FF5C00]/20' : ''} />

            <Button label="1" onClick={() => handleDigit('1')} />
            <Button label="2" onClick={() => handleDigit('2')} />
            <Button label="3" onClick={() => handleDigit('3')} />
            <Button label="+" variant="orange" onClick={() => handleOperation('+')} className={operation === '+' ? 'ring-4 ring-[#FF5C00]/20' : ''} />

            <Button label="0" wide onClick={() => handleDigit('0')} />
            <Button label="." onClick={handleDecimal} />
            <Button label="=" variant="orange" onClick={handleEquals} />
          </div>

          {/* Home Indicator */}
          {viewMode === 'mobile' && (
            <div className="mt-auto mb-2 flex justify-center">
              <div className="w-32 h-1.5 bg-black/10 rounded-full" />
            </div>
          )}
        </div>

        {/* History Overlay */}
        <AnimatePresence>
          {showHistory && (
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="absolute inset-0 bg-white z-50 p-6 pt-12 flex flex-col"
            >
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-bold text-[#1A1A1D]">History</h2>
                <button 
                  onClick={() => setShowHistory(false)}
                  className="text-[#4D7CFE] font-semibold text-lg"
                >
                  Done
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto space-y-4">
                {history.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-[#8E9199]/30">
                    <History size={48} className="mb-4 opacity-20" />
                    <p>No history yet</p>
                  </div>
                ) : (
                  history.map((item, i) => (
                    <motion.div 
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      key={i} 
                      className="text-right border-b border-black/5 pb-4"
                    >
                      <div className="text-[#8E9199] text-sm mb-1">{item.split('=')[0]}</div>
                      <div className="text-2xl font-semibold text-[#1A1A1D]">{item.split('=')[1]}</div>
                    </motion.div>
                  ))
                )}
              </div>

              <button 
                onClick={() => setHistory([])}
                className="mt-4 flex items-center justify-center gap-2 text-red-500 py-4 font-semibold hover:bg-red-50 rounded-xl transition-colors"
              >
                <Delete size={20} />
                Clear History
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer Info */}
      <div className="mt-8 text-[#8E9199]/40 text-sm flex flex-col items-center gap-1">
        <p>VividCalc v2.0</p>
        <p className="flex items-center gap-2">
          <kbd className="bg-black/5 px-1.5 py-0.5 rounded border border-black/5">Keyboard support enabled</kbd>
        </p>
      </div>
    </div>
  );
}
