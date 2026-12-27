import React from 'react';
import { BASIC_BUTTONS } from '../../data/calculatorButtons';
import { CalculatorButtonDef } from '../../types';
import { CalculatorButton } from './CalculatorButton';

interface BasicKeypadProps {
  onButtonClick: (btn: CalculatorButtonDef) => void;
}

export const BasicKeypad: React.FC<BasicKeypadProps> = ({ onButtonClick }) => {
  return (
    <div className="grid grid-cols-4 gap-2 sm:gap-3 p-1">
      {BASIC_BUTTONS.map((btn) => (
        <CalculatorButton
          key={btn.id}
          button={btn}
          onClick={onButtonClick}
          className="h-14 sm:h-16 text-xl sm:text-2xl font-bold"
        />
      ))}
    </div>
  );
};
