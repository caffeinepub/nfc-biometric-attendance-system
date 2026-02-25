import React, { useState, useMemo } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { AttendanceRecord, AttendanceMethod } from '../backend';
import { formatDate, formatTime } from '../utils/dateHelpers';
import { Wifi, Fingerprint, Search, Filter, ChevronUp, ChevronDown } from 'lucide-react';
import { cn } from '../lib/utils';

interface EnrichedRecord extends AttendanceRecord {
  userName?: string;
}

interface AttendanceTableProps {
  records: EnrichedRecord[];
  isLoading?: boolean;
  showUserColumn?: boolean;
  showFilters?: boolean;
}

type SortField = 'timestamp' | 'method' | 'userId';
type SortDir = 'asc' | 'desc';

export default function AttendanceTable({
  records,
  isLoading = false,
  showUserColumn = true,
  showFilters = true
}: AttendanceTableProps) {
  const [search, setSearch] = useState('');
  const [methodFilter, setMethodFilter] = useState<'all' | AttendanceMethod>('all');
  const [dateFilter, setDateFilter] = useState('');
  const [sortField, setSortField] = useState<SortField>('timestamp');
  const [sortDir, setSortDir] = useState<SortDir>('desc');

  const filtered = useMemo(() => {
    let result = [...records];

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (r) =>
          r.userId.toLowerCase().includes(q) ||
          (r.userName?.toLowerCase().includes(q) ?? false)
      );
    }

    if (methodFilter !== 'all') {
      result = result.filter((r) => r.method === methodFilter);
    }

    if (dateFilter) {
      const filterDate = new Date(dateFilter).toDateString();
      result = result.filter((r) => {
        const recDate = new Date(Number(r.timestamp / BigInt(1_000_000))).toDateString();
        return recDate === filterDate;
      });
    }

    result.sort((a, b) => {
      let cmp = 0;
      if (sortField === 'timestamp') {
        cmp = a.timestamp < b.timestamp ? -1 : a.timestamp > b.timestamp ? 1 : 0;
      } else if (sortField === 'method') {
        cmp = String(a.method).localeCompare(String(b.method));
      } else if (sortField === 'userId') {
        const aName = a.userName ?? a.userId;
        const bName = b.userName ?? b.userId;
        cmp = aName.localeCompare(bName);
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return result;
  }, [records, search, methodFilter, dateFilter, sortField, sortDir]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('desc');
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ChevronUp className="w-3 h-3 opacity-30" />;
    return sortDir === 'asc' ? (
      <ChevronUp className="w-3 h-3 text-primary" />
    ) : (
      <ChevronDown className="w-3 h-3 text-primary" />
    );
  };

  const clearFilters = () => {
    setSearch('');
    setMethodFilter('all');
    setDateFilter('');
  };

  const hasFilters = search || methodFilter !== 'all' || dateFilter;

  return (
    <div className="space-y-4">
      {showFilters && (
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by name or ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select
            value={methodFilter}
            onValueChange={(v) => setMethodFilter(v as 'all' | AttendanceMethod)}
          >
            <SelectTrigger className="w-full sm:w-44">
              <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
              <SelectValue placeholder="Method" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Methods</SelectItem>
              <SelectItem value={AttendanceMethod.nfcCard}>NFC Card</SelectItem>
              <SelectItem value={AttendanceMethod.biometric}>Biometric</SelectItem>
            </SelectContent>
          </Select>
          <Input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="w-full sm:w-44"
          />
          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters} className="whitespace-nowrap">
              Clear filters
            </Button>
          )}
        </div>
      )}

      <div className="rounded-xl border border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50 hover:bg-muted/50">
              {showUserColumn && (
                <TableHead
                  className="cursor-pointer select-none"
                  onClick={() => toggleSort('userId')}
                >
                  <div className="flex items-center gap-1">
                    Student <SortIcon field="userId" />
                  </div>
                </TableHead>
              )}
              <TableHead
                className="cursor-pointer select-none"
                onClick={() => toggleSort('timestamp')}
              >
                <div className="flex items-center gap-1">
                  Date <SortIcon field="timestamp" />
                </div>
              </TableHead>
              <TableHead>Check-in Time</TableHead>
              <TableHead
                className="cursor-pointer select-none"
                onClick={() => toggleSort('method')}
              >
                <div className="flex items-center gap-1">
                  Method <SortIcon field="method" />
                </div>
              </TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  {showUserColumn && (
                    <TableCell>
                      <Skeleton className="h-4 w-28" />
                    </TableCell>
                  )}
                  <TableCell>
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-20" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-5 w-20 rounded-full" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </TableCell>
                </TableRow>
              ))
            ) : filtered.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={showUserColumn ? 5 : 4}
                  className="text-center py-12 text-muted-foreground"
                >
                  {hasFilters
                    ? 'No records match your filters.'
                    : 'No attendance records found.'}
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((record) => (
                <TableRow
                  key={`${record.userId}-${record.timestamp}`}
                  className="data-table-row"
                >
                  {showUserColumn && (
                    <TableCell className="font-medium">
                      <div>
                        <p className="font-medium text-sm">{record.userName ?? 'Unknown'}</p>
                        <p className="text-xs text-muted-foreground font-mono">
                          {record.userId.slice(0, 12)}…
                        </p>
                      </div>
                    </TableCell>
                  )}
                  <TableCell className="text-sm">{formatDate(record.timestamp)}</TableCell>
                  <TableCell className="text-sm font-mono">
                    {formatTime(record.timestamp)}
                  </TableCell>
                  <TableCell>
                    {record.method === AttendanceMethod.nfcCard ? (
                      <span className="badge-nfc">
                        <Wifi className="w-3 h-3" /> NFC
                      </span>
                    ) : (
                      <span className="badge-biometric">
                        <Fingerprint className="w-3 h-3" /> Biometric
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    <span className="badge-present">✓ Present</span>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {!isLoading && filtered.length > 0 && (
        <p className="text-xs text-muted-foreground text-right">
          Showing {filtered.length} of {records.length} records
        </p>
      )}
    </div>
  );
}
