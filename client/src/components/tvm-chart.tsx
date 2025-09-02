import { useEffect, useRef } from 'react';
import { Chart, ChartConfiguration, registerables } from 'chart.js';
import { type ScheduleRow } from '@/lib/tvm-calculations';

Chart.register(...registerables);

interface TVMChartProps {
  schedule: ScheduleRow[];
}

export function TVMChart({ schedule }: TVMChartProps) {
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<Chart | null>(null);

  useEffect(() => {
    if (!chartRef.current || !schedule.length) return;

    // Destroy existing chart
    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    const ctx = chartRef.current.getContext('2d');
    if (!ctx) return;

    const labels = ['0', ...schedule.map((_, index) => (index + 1).toString())];
    
    // Calculate accumulated interest
    let accumulatedInterest = 0;
    const accumulatedInterestData = [0];
    const presentValueData = [schedule[0]?.pv || 0];
    const futureValueData = [schedule[0]?.pv || 0];
    const sumOfPaymentsData = [0];
    
    let sumOfPayments = 0;
    
    schedule.forEach((row) => {
      accumulatedInterest += row.interest;
      sumOfPayments += Math.abs(row.pmt);
      
      accumulatedInterestData.push(accumulatedInterest);
      presentValueData.push(row.pv);
      futureValueData.push(row.fv);
      sumOfPaymentsData.push(sumOfPayments);
    });

    const config: ChartConfiguration = {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'PV',
            data: presentValueData,
            borderColor: 'hsl(221.2, 83.2%, 53.3%)',
            backgroundColor: 'hsl(221.2, 83.2%, 53.3%, 0.1)',
            tension: 0.1,
            pointRadius: 3,
            pointHoverRadius: 5
          },
          {
            label: 'FV',
            data: futureValueData,
            borderColor: 'hsl(212, 95%, 68%)',
            backgroundColor: 'hsl(212, 95%, 68%, 0.1)',
            tension: 0.1,
            pointRadius: 3,
            pointHoverRadius: 5
          },
          {
            label: 'Sum of PMT',
            data: sumOfPaymentsData.map(val => -val), // Show as negative for outflows
            borderColor: 'hsl(216, 92%, 60%)',
            backgroundColor: 'hsl(216, 92%, 60%, 0.1)',
            tension: 0.1,
            pointRadius: 3,
            pointHoverRadius: 5
          },
          {
            label: 'Accumulated Interest',
            data: accumulatedInterestData,
            borderColor: 'hsl(210, 98%, 78%)',
            backgroundColor: 'hsl(210, 98%, 78%, 0.1)',
            tension: 0.1,
            pointRadius: 3,
            pointHoverRadius: 5
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          intersect: false,
          mode: 'index'
        },
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              padding: 20,
              usePointStyle: true
            }
          },
          tooltip: {
            backgroundColor: 'white',
            titleColor: 'black',
            bodyColor: 'black',
            borderColor: 'hsl(214.3, 31.8%, 91.4%)',
            borderWidth: 1,
            callbacks: {
              label: function(context) {
                const label = context.dataset.label || '';
                const value = context.parsed.y;
                return `${label}: $${value.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
              }
            }
          }
        },
        scales: {
          x: {
            title: {
              display: true,
              text: 'Period'
            },
            grid: {
              color: 'hsl(214.3, 31.8%, 91.4%)'
            }
          },
          y: {
            title: {
              display: true,
              text: 'Amount ($)'
            },
            grid: {
              color: 'hsl(214.3, 31.8%, 91.4%)'
            },
            ticks: {
              callback: function(value) {
                return '$' + Number(value).toLocaleString('en-US');
              }
            }
          }
        }
      }
    };

    chartInstance.current = new Chart(ctx, config);

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
        chartInstance.current = null;
      }
    };
  }, [schedule]);

  return (
    <canvas 
      ref={chartRef} 
      className="w-full h-full"
      data-testid="chart-tvm"
    />
  );
}
