/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';

export const BmiCalculator: React.FC = () => {
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [result, setResult] = useState<{ bmi: number; label: string; color: string } | null>(null);

  const calculate = () => {
    const w = parseFloat(weight);
    const h = parseFloat(height) / 100;
    if (!w || !h) return;
    const bmi = w / (h * h);
    let label = 'Obese';
    let color = 'bg-red-100 text-red-800 border-red-200';
    if (bmi < 18.5) {
      label = 'Underweight';
      color = 'bg-blue-100 text-blue-800 border-blue-200';
    } else if (bmi < 25) {
      label = 'Healthy';
      color = 'bg-emerald-100 text-emerald-800 border-emerald-200';
    } else if (bmi < 30) {
      label = 'Overweight';
      color = 'bg-amber-100 text-amber-800 border-amber-200';
    }
    setResult({ bmi: Math.round(bmi * 10) / 10, label, color });
  };

  return (
    <div className="bg-white rounded-2xl border p-5 shadow-sm">
      <h3 className="font-bold text-[#003d9b] mb-3">BMI Calculator</h3>
      <div className="grid grid-cols-2 gap-3 mb-3">
        <input type="number" placeholder="Weight (kg)" className="border rounded-lg px-3 py-2 text-sm" value={weight} onChange={(e) => setWeight(e.target.value)} />
        <input type="number" placeholder="Height (cm)" className="border rounded-lg px-3 py-2 text-sm" value={height} onChange={(e) => setHeight(e.target.value)} />
      </div>
      <button type="button" onClick={calculate} className="w-full py-2 bg-[#003d9b] text-white rounded-lg text-sm font-semibold">Calculate</button>
      {result && (
        <div className={`mt-4 p-3 rounded-lg border text-center ${result.color}`}>
          <p className="text-2xl font-black">{result.bmi}</p>
          <p className="text-sm font-semibold">{result.label}</p>
        </div>
      )}
    </div>
  );
};
