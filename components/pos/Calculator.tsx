
import React, { useState } from 'react';

interface CalculatorProps {
  onClose: () => void;
}

const Calculator: React.FC<CalculatorProps> = ({ onClose }) => {
  const [display, setDisplay] = useState('0');
  const [firstOperand, setFirstOperand] = useState<number | null>(null);
  const [operator, setOperator] = useState<string | null>(null);
  const [waitingForSecondOperand, setWaitingForSecondOperand] = useState(false);

  const inputDigit = (digit: string) => {
    if (waitingForSecondOperand) {
      setDisplay(digit);
      setWaitingForSecondOperand(false);
    } else {
      setDisplay(display === '0' ? digit : display + digit);
    }
  };

  const inputDecimal = () => {
    if (!display.includes('.')) {
      setDisplay(display + '.');
    }
  };

  const clearDisplay = () => {
    setDisplay('0');
    setFirstOperand(null);
    setOperator(null);
    setWaitingForSecondOperand(false);
  };

  const performOperation = (nextOperator: string) => {
    const inputValue = parseFloat(display);

    if (firstOperand === null) {
      setFirstOperand(inputValue);
    } else if (operator) {
      const result = calculate(firstOperand, inputValue, operator);
      setDisplay(String(result));
      setFirstOperand(result);
    }

    setWaitingForSecondOperand(true);
    setOperator(nextOperator);
  };

  const calculate = (first: number, second: number, op: string): number => {
    switch (op) {
      case '+': return first + second;
      case '-': return first - second;
      case '*': return first * second;
      case '/': return first / second;
      case '=': return second;
      default: return second;
    }
  };

  const handleEquals = () => {
    if (operator && firstOperand !== null) {
      const result = calculate(firstOperand, parseFloat(display), operator);
      setDisplay(String(result));
      setFirstOperand(null);
      setOperator(null);
      setWaitingForSecondOperand(true);
    }
  };

  const Button: React.FC<{onClick: () => void, children: React.ReactNode, className?: string}> = ({ onClick, children, className }) => (
    <button onClick={onClick} className={`text-2xl p-4  transition-colors ${className}`}>
      {children}
    </button>
  );

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white  shadow-xl p-4 w-full max-w-xs">
        <div className="bg-primary text-white text-4xl text-right p-4 -lg mb-2 break-all">{display}</div>
        <div className="grid grid-cols-4 gap-2">
            <Button onClick={clearDisplay} className="col-span-2 bg-danger/80 text-white hover:bg-danger">AC</Button>
            <Button onClick={() => performOperation('/')} className="bg-gray-300 hover:bg-gray-400">/</Button>
            <Button onClick={() => performOperation('*')} className="bg-gray-300 hover:bg-gray-400">*</Button>
            
            <Button onClick={() => inputDigit('7')} className="bg-gray-200 hover:bg-gray-300">7</Button>
            <Button onClick={() => inputDigit('8')} className="bg-gray-200 hover:bg-gray-300">8</Button>
            <Button onClick={() => inputDigit('9')} className="bg-gray-200 hover:bg-gray-300">9</Button>
            <Button onClick={() => performOperation('-')} className="bg-gray-300 hover:bg-gray-400">-</Button>

            <Button onClick={() => inputDigit('4')} className="bg-gray-200 hover:bg-gray-300">4</Button>
            <Button onClick={() => inputDigit('5')} className="bg-gray-200 hover:bg-gray-300">5</Button>
            <Button onClick={() => inputDigit('6')} className="bg-gray-200 hover:bg-gray-300">6</Button>
            <Button onClick={() => performOperation('+')} className="bg-gray-300 hover:bg-gray-400">+</Button>
            
            <Button onClick={() => inputDigit('1')} className="bg-gray-200 hover:bg-gray-300">1</Button>
            <Button onClick={() => inputDigit('2')} className="bg-gray-200 hover:bg-gray-300">2</Button>
            <Button onClick={() => inputDigit('3')} className="bg-gray-200 hover:bg-gray-300">3</Button>
            <Button onClick={handleEquals} className="row-span-2 bg-secondary text-primary hover:bg-amber-300">=</Button>

            <Button onClick={() => inputDigit('0')} className="col-span-2 bg-gray-200 hover:bg-gray-300">0</Button>
            <Button onClick={inputDecimal} className="bg-gray-200 hover:bg-gray-300">.</Button>
        </div>
        <button onClick={onClose} className="w-full mt-4 bg-primary text-white font-bold py-2  hover:bg-slate-700">Cerrar</button>
      </div>
    </div>
  );
};

export default Calculator;
