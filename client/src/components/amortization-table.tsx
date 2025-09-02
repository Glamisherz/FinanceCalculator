import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatCurrency } from '@/lib/tvm-calculations';
import { type ScheduleRow } from '@/lib/tvm-calculations';

interface AmortizationTableProps {
  schedule: ScheduleRow[];
}

export function AmortizationTable({ schedule }: AmortizationTableProps) {
  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted">
            <TableHead className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Period
            </TableHead>
            <TableHead className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
              PV
            </TableHead>
            <TableHead className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
              PMT
            </TableHead>
            <TableHead className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Interest
            </TableHead>
            <TableHead className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
              FV
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {schedule.map((row, index) => (
            <TableRow 
              key={row.period} 
              className={index % 2 === 1 ? 'bg-muted/30' : ''}
              data-testid={`row-schedule-${row.period}`}
            >
              <TableCell className="px-6 py-4 whitespace-nowrap text-sm font-medium text-foreground">
                {row.period}
              </TableCell>
              <TableCell className="px-6 py-4 whitespace-nowrap text-sm text-foreground" data-testid={`cell-pv-${row.period}`}>
                {formatCurrency(row.pv)}
              </TableCell>
              <TableCell className="px-6 py-4 whitespace-nowrap text-sm text-foreground" data-testid={`cell-pmt-${row.period}`}>
                {formatCurrency(row.pmt)}
              </TableCell>
              <TableCell className="px-6 py-4 whitespace-nowrap text-sm text-foreground" data-testid={`cell-interest-${row.period}`}>
                {formatCurrency(row.interest)}
              </TableCell>
              <TableCell className="px-6 py-4 whitespace-nowrap text-sm text-foreground" data-testid={`cell-fv-${row.period}`}>
                {formatCurrency(row.fv)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
