import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown, Save } from 'lucide-react';
import { TVMChart } from './tvm-chart';
import { AmortizationTable } from './amortization-table';
import { calculateTVM, formatCurrency, formatNumber, type TVMParams, type TVMResult } from '@/lib/tvm-calculations';
import { useToast } from '@/hooks/use-toast';

const PARAMETER_TABS = [
  { id: 'fv', label: 'FV', title: 'Future Value' },
  { id: 'pmt', label: 'PMT', title: 'Periodic Payment' },
  { id: 'iy', label: 'I/Y', title: 'Interest Rate' },
  { id: 'n', label: 'N', title: 'Number of Periods' },
  { id: 'pv', label: 'PV', title: 'Present Value' },
] as const;

export function TVMCalculator() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<string>('fv');
  const [showSettings, setShowSettings] = useState(false);
  const [result, setResult] = useState<TVMResult | null>(null);
  const [error, setError] = useState<string>('');
  
  const [params, setParams] = useState<TVMParams>({
    n: 10,
    iy: 6,
    pv: 20000,
    pmt: -2000,
    fv: undefined,
    py: 1,
    cy: 1,
    timing: 'end'
  });

  // Calculate when tab changes  
  useEffect(() => {
    setResult(null);
    setError('');
  }, [activeTab]);

  const hasRequiredParams = (): boolean => {
    const requiredParams = PARAMETER_TABS.filter(tab => tab.id !== activeTab).map(tab => tab.id);
    return requiredParams.every(param => {
      const value = params[param as keyof TVMParams];
      return value !== undefined && value !== null && (typeof value === 'string' ? value !== '' : true);
    });
  };

  const handleInputChange = (field: keyof TVMParams, value: string | number | 'end' | 'beginning') => {
    setError('');
    setParams(prev => ({
      ...prev,
      [field]: field === 'timing' ? value : (value === '' || value === null ? undefined : Number(value))
    }));
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    // Clear the value for the parameter we're calculating
    setParams(prev => ({
      ...prev,
      [tab]: undefined
    }));
  };

  const handleCalculate = () => {
    try {
      const calculationParams = { ...params };
      delete calculationParams[activeTab as keyof TVMParams];
      
      const tvmResult = calculateTVM(calculationParams, activeTab);
      setResult(tvmResult);
      setError('');
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Calculation failed';
      setError(errorMessage);
      setResult(null);
      toast({
        title: "Calculation Error",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  const handleExport = () => {
    if (!result) return;
    
    const csvContent = [
      ['Period', 'Present Value', 'Payment', 'Interest', 'Future Value'],
      ...result.schedule.map(row => [
        row.period.toString(),
        formatCurrency(row.pv),
        formatCurrency(row.pmt),
        formatCurrency(row.interest),
        formatCurrency(row.fv)
      ])
    ].map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'amortization-schedule.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Calculator Panel */}
      <div className="lg:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle>Calculate Parameter</CardTitle>
            {/* Parameter Selection Tabs */}
            <div className="grid grid-cols-5 gap-2">
              {PARAMETER_TABS.map((tab) => (
                <Button
                  key={tab.id}
                  variant={activeTab === tab.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleTabChange(tab.id)}
                  className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
                  data-testid={`tab-${tab.id}`}
                >
                  {tab.label}
                </Button>
              ))}
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {error && (
              <div className="p-3 rounded-md bg-destructive/10 border border-destructive/20 text-destructive text-sm">
                {error}
              </div>
            )}

            {/* Input Form */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* N Field */}
              <div className="space-y-2">
                <Label htmlFor="n">N (# of periods)</Label>
                <Input
                  id="n"
                  type="number"
                  step="any"
                  value={params.n ?? ''}
                  onChange={(e) => handleInputChange('n', e.target.value)}
                  readOnly={activeTab === 'n'}
                  className={`input-field ${activeTab === 'n' ? 'bg-muted text-muted-foreground' : ''}`}
                  placeholder={activeTab === 'n' ? 'To be calculated' : ''}
                  data-testid="input-n"
                />
              </div>

              {/* I/Y Field */}
              <div className="space-y-2">
                <Label htmlFor="iy">I/Y (Interest per year %)</Label>
                <Input
                  id="iy"
                  type="number"
                  step="any"
                  value={params.iy ?? ''}
                  onChange={(e) => handleInputChange('iy', e.target.value)}
                  readOnly={activeTab === 'iy'}
                  className={`input-field ${activeTab === 'iy' ? 'bg-muted text-muted-foreground' : ''}`}
                  placeholder={activeTab === 'iy' ? 'To be calculated' : ''}
                  data-testid="input-iy"
                />
              </div>

              {/* PV Field */}
              <div className="space-y-2">
                <Label htmlFor="pv">PV (Present Value)</Label>
                <Input
                  id="pv"
                  type="number"
                  step="any"
                  value={params.pv ?? ''}
                  onChange={(e) => handleInputChange('pv', e.target.value)}
                  readOnly={activeTab === 'pv'}
                  className={`input-field ${activeTab === 'pv' ? 'bg-muted text-muted-foreground' : ''}`}
                  placeholder={activeTab === 'pv' ? 'To be calculated' : ''}
                  data-testid="input-pv"
                />
              </div>

              {/* PMT Field */}
              <div className="space-y-2">
                <Label htmlFor="pmt">PMT (Periodic Payment)</Label>
                <Input
                  id="pmt"
                  type="number"
                  step="any"
                  value={params.pmt ?? ''}
                  onChange={(e) => handleInputChange('pmt', e.target.value)}
                  readOnly={activeTab === 'pmt'}
                  className={`input-field ${activeTab === 'pmt' ? 'bg-muted text-muted-foreground' : ''}`}
                  placeholder={activeTab === 'pmt' ? 'To be calculated' : ''}
                  data-testid="input-pmt"
                />
              </div>

              {/* FV Field */}
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="fv">FV (Future Value)</Label>
                <Input
                  id="fv"
                  type="number"
                  step="any"
                  value={params.fv ?? ''}
                  onChange={(e) => handleInputChange('fv', e.target.value)}
                  readOnly={activeTab === 'fv'}
                  className={`input-field ${activeTab === 'fv' ? 'bg-muted text-muted-foreground' : ''}`}
                  placeholder={activeTab === 'fv' ? 'To be calculated' : ''}
                  data-testid="input-fv"
                />
              </div>
            </div>

            {/* Advanced Settings */}
            <Collapsible open={showSettings} onOpenChange={setShowSettings}>
              <CollapsibleTrigger asChild>
                <Button variant="ghost" className="p-0 h-auto font-medium text-primary hover:text-primary/80" data-testid="button-settings-toggle">
                  <span>{showSettings ? '- Settings' : '+ Settings'}</span>
                  <ChevronDown className={`ml-2 h-4 w-4 transition-transform ${showSettings ? 'rotate-180' : ''}`} />
                </Button>
              </CollapsibleTrigger>
              
              <CollapsibleContent className="mt-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="py">P/Y (# of periods per year)</Label>
                    <Input
                      id="py"
                      type="number"
                      min="1"
                      value={params.py ?? 1}
                      onChange={(e) => handleInputChange('py', e.target.value)}
                      className="input-field"
                      data-testid="input-py"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="cy">C/Y (# of times compounded per year)</Label>
                    <Input
                      id="cy"
                      type="number"
                      min="1"
                      value={params.cy ?? 1}
                      onChange={(e) => handleInputChange('cy', e.target.value)}
                      className="input-field"
                      data-testid="input-cy"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="timing">PMT made at</Label>
                    <Select
                      value={params.timing || 'end'}
                      onValueChange={(value: 'end' | 'beginning') => handleInputChange('timing', value)}
                    >
                      <SelectTrigger className="input-field" data-testid="select-timing">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="end">End of each period</SelectItem>
                        <SelectItem value="beginning">Beginning of each period</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CollapsibleContent>
            </Collapsible>

            {/* Calculate Button */}
            <div className="pt-4">
              <Button 
                onClick={handleCalculate}
                className="calculate-btn w-full md:w-auto px-8 py-3"
                disabled={!hasRequiredParams()}
                data-testid="button-calculate"
              >
                Calculate
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Results Panel */}
      <div className="space-y-6">
        {/* Results Summary */}
        <Card>
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <CardTitle>Results</CardTitle>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={handleExport}
                disabled={!result}
                data-testid="button-export"
              >
                <Save className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          
          <CardContent className="space-y-4">
            <div className="text-center">
              <div className="text-sm text-muted-foreground mb-1">
                {PARAMETER_TABS.find(tab => tab.id === activeTab)?.title}
              </div>
              <div className="text-2xl font-bold text-foreground" data-testid="text-calculated-value">
                {result ? (
                  activeTab === 'iy' ? 
                    `${formatNumber(result.calculatedValue, 4)}%` : 
                    formatCurrency(result.calculatedValue)
                ) : (
                  '--'
                )}
              </div>
            </div>
            
            {result && (
              <div className="border-t border-border pt-4 space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Sum of all periodic payments</span>
                  <span className="text-sm font-medium" data-testid="text-total-payments">
                    {formatCurrency(result.totalPayments)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Total Interest</span>
                  <span className="text-sm font-medium" data-testid="text-total-interest">
                    {formatCurrency(result.totalInterest)}
                  </span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Chart */}
        {result && result.schedule.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Value Changes Over Time</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <TVMChart schedule={result.schedule} />
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Schedule Table */}
      {result && result.schedule.length > 0 && (
        <div className="mt-8 lg:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle>Amortization Schedule</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <AmortizationTable schedule={result.schedule} />
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
