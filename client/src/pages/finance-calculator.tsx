import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown, Save } from 'lucide-react';
import { TVMCalculator } from '@/components/tvm-calculator';
import { TVMChart } from '@/components/tvm-chart';
import { AmortizationTable } from '@/components/amortization-table';
import { calculateTVM, formatCurrency, type TVMParams, type TVMResult } from '@/lib/tvm-calculations';
import { useToast } from '@/hooks/use-toast';

export default function FinanceCalculator() {
  return (
    <div className="bg-background min-h-screen">
      {/* Header */}
      <header className="bg-card border-b border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-foreground mb-2">Finance Calculator</h1>
            <p className="text-muted-foreground text-lg">Time Value of Money Calculator - Calculate FV, PMT, I/Y, N, or PV</p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <TVMCalculator />
        
        {/* Educational Content */}
        <div className="mt-8 bg-card rounded-lg border border-border shadow-sm p-6">
          <h3 className="text-lg font-semibold mb-4">About Time Value of Money</h3>
          <div className="prose prose-sm max-w-none text-muted-foreground">
            <p className="mb-4">
              This finance calculator works the same way as professional financial calculators like the BA II Plus or HP 12CP. 
              It can calculate any one of the five key parameters: Future Value (FV), Present Value (PV), Periodic Payment (PMT), 
              Interest Rate (I/Y), or Number of Periods (N).
            </p>
            <p>
              The Time Value of Money concept states that money available today is worth more than the same amount in the future 
              due to its potential earning capacity. This fundamental principle underlies all financial calculations and investment decisions.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
