import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Play, Download, Database, ChevronUp, ChevronDown } from 'lucide-react';
import { useDuckDB } from '@/contexts/DatabaseContext';
import { useTab } from '@/contexts/TabContext';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';

export const QueryTab: React.FC = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [executionTime, setExecutionTime] = useState<number | null>(null);
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  
  const { executeQuery, tables, isInitialized } = useDuckDB();
  const { toast } = useToast();
  const { pendingQuery, clearPendingQuery } = useTab();

  // Handle pending query when tab becomes active
  useEffect(() => {
    if (pendingQuery && isInitialized && executeQuery) {
      setQuery(pendingQuery);
      clearPendingQuery();
      // Auto-execute the query
      const runPendingQuery = async () => {
        setIsLoading(true);
        const startTime = performance.now();
        
        try {
          const result = await executeQuery(pendingQuery);
          const endTime = performance.now();
          setExecutionTime(endTime - startTime);
          setResults(result);
          toast({
            title: "Query Executed",
            description: `Returned ${result.length} rows`
          });
        } catch (error) {
          toast({
            title: "Query Error",
            description: error instanceof Error ? error.message : "Unknown error occurred",
            variant: "destructive"
          });
        } finally {
          setIsLoading(false);
        }
      };
      
      runPendingQuery();
    }
  }, [pendingQuery, isInitialized, executeQuery, clearPendingQuery, toast]);

  const handleRunQuery = async () => {
    if (!query.trim()) {
      toast({
        title: "Query Required",
        description: "Please enter a SQL query to execute",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    const startTime = performance.now();

    try {
      const result = await executeQuery(query);
      const endTime = performance.now();
      
      setResults(result);
      setExecutionTime(endTime - startTime);
      
      toast({
        title: "Query Executed",
        description: `Returned ${result.length} rows in ${(endTime - startTime).toFixed(2)}ms`
      });
    } catch (error) {
      console.error('Query error:', error);
      toast({
        title: "Query Failed",
        description: error instanceof Error ? error.message : "An error occurred",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.ctrlKey && e.key === 'Enter') {
      e.preventDefault();
      handleRunQuery();
    }
  };

  const handleSort = (columnName: string) => {
    if (sortColumn === columnName) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(columnName);
      setSortDirection('asc');
    }
  };

  // Process results to handle duplicate column names
  const { processedResults, columnHeaders } = React.useMemo(() => {
    if (results.length === 0) return { processedResults: [], columnHeaders: [] };
    
    console.log('Raw results from DuckDB:', results.length, 'rows');
    
    // Convert proxy objects to plain objects using JSON serialization
    let plainResults: any[] = [];
    try {
      plainResults = JSON.parse(JSON.stringify(results));
      console.log('Successfully converted to plain objects');
    } catch (error) {
      console.error('JSON serialization failed:', error);
      // Fallback: try to manually extract data
      plainResults = results.map((row, index) => {
        const plainRow: any = {};
        try {
          // Try to access known column names from both tables
          const knownColumns = ['trade_id', 'price', 'is_market_open', 'trade_date', 'execution_time', 'ticker'];
          knownColumns.forEach(col => {
            if (row[col] !== undefined) {
              plainRow[col] = row[col];
            }
          });
        } catch (e) {
          console.error(`Error processing row ${index}:`, e);
        }
        return plainRow;
      });
    }
    
    if (plainResults.length === 0) {
      return { processedResults: [], columnHeaders: [] };
    }
    
    const firstRow = plainResults[0];
    console.log('First plain row:', firstRow);
    
    const originalKeys = Object.keys(firstRow);
    console.log('Original keys:', originalKeys);
    
    const columnHeaders: string[] = [];
    const keyMapping: { [originalKey: string]: string } = {};
    
    // Track duplicate column names and append suffixes
    const keyCount: { [key: string]: number } = {};
    
    originalKeys.forEach(key => {
      if (keyCount[key]) {
        keyCount[key]++;
        const newKey = `${key} (${keyCount[key]})`;
        keyMapping[key] = newKey;
        columnHeaders.push(newKey);
      } else {
        keyCount[key] = 1;
        keyMapping[key] = key;
        columnHeaders.push(key);
      }
    });
    
    console.log('Column headers:', columnHeaders);
    
    // Create processed results with renamed keys if there were duplicates
    const processedResults = plainResults.map(row => {
      const processedRow: any = {};
      Object.entries(row).forEach(([key, value]) => {
        const mappedKey = keyMapping[key] || key;
        processedRow[mappedKey] = value;
      });
      return processedRow;
    });
    
    console.log('Processed results:', processedResults.length, 'rows');
    
    return { processedResults, columnHeaders };
  }, [results]);

  const sortedResults = React.useMemo(() => {
    if (!sortColumn || processedResults.length === 0) return processedResults;
    
    return [...processedResults].sort((a, b) => {
      const aVal = a[sortColumn];
      const bVal = b[sortColumn];
      
      // Handle null/undefined values
      if (aVal == null && bVal == null) return 0;
      if (aVal == null) return sortDirection === 'asc' ? 1 : -1;
      if (bVal == null) return sortDirection === 'asc' ? -1 : 1;
      
      // Handle different data types
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
      }
      
      // Convert to strings for comparison
      const aStr = String(aVal).toLowerCase();
      const bStr = String(bVal).toLowerCase();
      
      if (aStr < bStr) return sortDirection === 'asc' ? -1 : 1;
      if (aStr > bStr) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }, [processedResults, sortColumn, sortDirection]);

  const formatCellValue = (value: any): string => {
    if (value == null) return '';
    
    // Check if it's a timestamp (number > 1000000000000 indicates milliseconds since epoch)
    if (typeof value === 'number' && value > 1000000000000 && value < 9999999999999) {
      const date = new Date(value);
      if (!isNaN(date.getTime())) {
        // Check if it has time component (not just a date)
        const hasTimeComponent = value % 86400000 !== 0; // 86400000 ms in a day
        return hasTimeComponent ? 
          format(date, 'yyyy-MM-dd HH:mm:ss') : 
          format(date, 'yyyy-MM-dd');
      }
    }
    
    return String(value);
  };


  return (
    <div className="space-y-6 h-full flex flex-col">
      <div>
        <h2 className="text-2xl font-heading font-semibold text-foreground tracking-tight-heading">
          SQL Query
        </h2>
        <p className="text-muted-foreground mt-1">
          Run SQL queries against your imported tables
        </p>
      </div>

      {/* Query Editor */}
      <Card className="border-enterprise-border flex-1 flex flex-col">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Database className="h-5 w-5 text-enterprise-accent" />
              <span>Query Editor</span>
            </div>
            <div className="flex items-center space-x-2">
              <Button 
                onClick={handleRunQuery} 
                disabled={isLoading || !isInitialized || tables.length === 0}
                size="sm"
              >
                <Play className="h-4 w-4 mr-1" />
                {isLoading ? 'Running...' : 'Run Query'}
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col">
          {tables.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center text-muted-foreground">
                <Database className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <h3 className="font-medium mb-2">No Tables Available</h3>
                <p className="text-sm">Import data first to start querying</p>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col space-y-2">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-foreground">SQL Query</label>
                  <span className="text-xs text-muted-foreground">Press Ctrl+Enter to execute</span>
                </div>
                <textarea
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Enter your SQL query here..."
                  className="w-full min-h-24 max-h-64 p-3 border border-enterprise-border rounded-lg font-mono text-sm resize-none focus:outline-none focus:ring-2 focus:ring-enterprise-accent overflow-y-auto"
                  style={{ height: `${Math.min(Math.max(96, (query.split('\n').length + 1) * 24), 256)}px` }}
                />
              </div>

              {/* Results */}
              {results.length > 0 && (
                <div className="flex-1 flex flex-col space-y-3 min-h-0">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                      <span>{sortedResults.length} rows</span>
                      {executionTime && (
                        <span>{executionTime.toFixed(2)}ms</span>
                      )}
                    </div>
                    <Button variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-1" />
                      Download CSV
                    </Button>
                  </div>
                  
                  <div className="flex-1 border border-enterprise-border rounded-lg overflow-auto min-h-0">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-secondary border-b">
                          {columnHeaders.map((header) => (
                            <th 
                              key={header} 
                              className="px-3 py-2 text-left font-medium cursor-pointer hover:bg-secondary/70 select-none"
                              onClick={() => handleSort(header)}
                            >
                              <div className="flex items-center space-x-1">
                                <span>{header}</span>
                                {sortColumn === header && (
                                  sortDirection === 'asc' ? 
                                    <ChevronUp className="h-3 w-3" /> : 
                                    <ChevronDown className="h-3 w-3" />
                                )}
                              </div>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {sortedResults.slice(0, 100).map((row, index) => (
                          <tr key={index} className="border-b border-enterprise-border hover:bg-secondary/50">
                             {columnHeaders.map((header, colIndex) => (
                               <td key={colIndex} className="px-3 py-2">
                                 {formatCellValue(row[header])}
                               </td>
                             ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};