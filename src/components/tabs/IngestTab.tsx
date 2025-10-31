import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Database, ArrowRight, Edit, Plus, FileUp, Edit2 } from 'lucide-react';
import { useFile, ColumnSchema } from '@/contexts/FileContext';
import { useDuckDB } from '@/contexts/DatabaseContext';
import { useTab } from '@/contexts/TabContext';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
export const IngestTab: React.FC = () => {
  const { fileData, setFileData } = useFile();
  const { tables, executeQuery, refreshTables, isInitialized } = useDuckDB();
  const { setQueryAndExecute } = useTab();
  const { toast } = useToast();
  const [schema, setSchema] = useState<ColumnSchema[]>(fileData?.schema || []);
  const [tableName, setTableName] = useState(() => {
    if (!fileData) return '';
    const baseName = fileData.file.name.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
    return baseName || 'imported_table';
  });
  const [destinationType, setDestinationType] = useState<'new' | 'existing'>('new');
  const [selectedExistingTable, setSelectedExistingTable] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  if (!fileData) {
    return <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-heading font-semibold text-foreground tracking-tight-heading">
            Ingest Data
          </h2>
          <p className="text-muted-foreground mt-1">
            Review schema and create or append to tables
          </p>
        </div>

        <Card className="border-enterprise-border">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Database className="h-5 w-5 text-enterprise-accent" />
              <span>Schema & Destination</span>
            </CardTitle>
            <CardDescription>
              Configure column types and select table destination
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center py-12 text-muted-foreground">
              <div className="text-center">
                <ArrowRight className="h-8 w-8 mx-auto mb-3 opacity-50" />
                <p>Upload a file first to configure ingestion</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>;
  }
  const updateColumnType = (columnName: string, newType: ColumnSchema['type']) => {
    setSchema(prevSchema => prevSchema.map(col => col.name === columnName ? {
      ...col,
      type: newType
    } : col));
  };

  const updateColumnNullable = (columnName: string, nullable: boolean) => {
    setSchema(prevSchema => prevSchema.map(col => col.name === columnName ? {
      ...col,
      nullable
    } : col));
  };

  const updateColumnName = (oldName: string, newName: string) => {
    setSchema(prevSchema => prevSchema.map(col => col.name === oldName ? {
      ...col,
      name: newName
    } : col));
  };

  const checkSchemaCompatibility = (existingTableName: string) => {
    const existingTable = tables.find(t => t.name === existingTableName);
    if (!existingTable) return { compatible: false, issues: ['Table not found'] };

    const issues: string[] = [];
    
    // Check if all columns in new schema exist in existing table
    for (const newCol of schema) {
      const existingCol = existingTable.columns.find(c => c.name === newCol.name);
      if (!existingCol) {
        issues.push(`Column '${newCol.name}' does not exist in target table`);
      } else if (existingCol.type.toLowerCase() !== newCol.type.toLowerCase()) {
        issues.push(`Column '${newCol.name}' type mismatch: expected ${existingCol.type}, got ${newCol.type}`);
      }
    }

    return { compatible: issues.length === 0, issues };
  };

  const createTable = async () => {
    if (!fileData) return;
    
    // Check if database is properly initialized
    if (!executeQuery || !isInitialized) {
      toast({
        variant: "destructive",
        title: "Database Not Ready",
        description: "Database is still initializing. Please wait a moment and try again."
      });
      return;
    }
    
    setIsCreating(true);
    try {
      if (destinationType === 'existing') {
        const compatibility = checkSchemaCompatibility(selectedExistingTable);
        if (!compatibility.compatible) {
          toast({
            variant: "destructive",
            title: "Schema Incompatible",
            description: compatibility.issues.join('; ')
          });
          return;
        }
      }

      // Create column definitions
      const columnDefs = schema.map(col => 
        `"${col.name}" ${col.type}${col.nullable ? '' : ' NOT NULL'}`
      ).join(', ');

      if (destinationType === 'new') {
        // Create new table
        const createTableSQL = `CREATE TABLE "${tableName}" (${columnDefs})`;
        await executeQuery(createTableSQL);
      }

      // Insert data
      const targetTable = destinationType === 'new' ? tableName : selectedExistingTable;
      const columnNames = schema.map(col => `"${col.name}"`).join(', ');
      const values = fileData.preview.map(row => {
        const vals = schema.map(col => {
          const value = row[col.name];
          if (value === null || value === undefined || value === '') {
            return 'NULL';
          }
          if (col.type === 'VARCHAR' || col.type === 'DATE' || col.type === 'TIMESTAMP') {
            return `'${String(value).replace(/'/g, "''")}'`;
          }
          return String(value);
        }).join(', ');
        return `(${vals})`;
      }).join(', ');

      const insertSQL = `INSERT INTO "${targetTable}" (${columnNames}) VALUES ${values}`;
      await executeQuery(insertSQL);

      await refreshTables();
      
      toast({
        title: destinationType === 'new' ? "Table Created" : "Data Appended",
        description: `Successfully ${destinationType === 'new' ? 'created' : 'added to'} ${targetTable} with ${fileData.rowCount.toLocaleString()} rows`
      });
      
      // Clear file data after successful ingestion
      setFileData(null);
      
      // Switch to Query tab with pre-filled query
      setQueryAndExecute(`SELECT * FROM "${targetTable}" LIMIT 10;`);
    } catch (error) {
      console.error('Failed to create/append table:', error);
      toast({
        variant: "destructive",
        title: "Failed to Create Table",
        description: error instanceof Error ? error.message : 'Unknown error occurred'
      });
    } finally {
      setIsCreating(false);
    }
  };
  return <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-heading font-semibold text-foreground tracking-tight-heading">
          Schema Review
        </h2>
        <p className="text-muted-foreground mt-1">
          Review and adjust column types before creating your table
        </p>
      </div>

      {/* File Summary */}
      <Card className="border-enterprise-border">
        <CardHeader>
          <CardTitle>File Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">File:</span>
              <p className="font-medium">{fileData.file.name}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Rows:</span>
              <p className="font-medium">{fileData.rowCount.toLocaleString()}</p>
            </div>
            <div>
              <span className="text-muted-foreground">Columns:</span>
              <p className="font-medium">{schema.length}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Schema Configuration */}
      <Card className="border-enterprise-border">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Edit className="h-5 w-5 text-enterprise-accent" />
            <span>Column Schema</span>
          </CardTitle>
          <CardDescription>
            We inferred types from a sample. Click column names to rename them or adjust data types as needed.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Column Name</TableHead>
                <TableHead>Data Type</TableHead>
                <TableHead>Nullable</TableHead>
                <TableHead>Sample Values</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {schema.map((column, index) => <TableRow key={`${column.name}-${index}`}>
                  <TableCell className="font-medium">
                    <div className="group relative flex items-center space-x-2 hover:bg-muted/50 rounded px-2 py-1 -mx-2 -my-1">
                      <Input
                        value={column.name}
                        onChange={(e) => updateColumnName(column.name, e.target.value)}
                        className="border-0 p-0 h-auto font-medium bg-transparent focus-visible:ring-1 focus-visible:ring-offset-0 cursor-text"
                        placeholder="Column name"
                      />
                      <Edit2 className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                    </div>
                  </TableCell>
                  <TableCell>
                    <Select value={column.type} onValueChange={(value: ColumnSchema['type']) => updateColumnType(column.name, value)}>
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="VARCHAR">VARCHAR</SelectItem>
                        <SelectItem value="INTEGER">INTEGER</SelectItem>
                        <SelectItem value="DOUBLE">DOUBLE</SelectItem>
                        <SelectItem value="BOOLEAN">BOOLEAN</SelectItem>
                        <SelectItem value="DATE">DATE</SelectItem>
                        <SelectItem value="TIMESTAMP">TIMESTAMP</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <Select 
                      value={column.nullable ? "true" : "false"} 
                      onValueChange={(value) => updateColumnNullable(column.name, value === "true")}
                    >
                      <SelectTrigger className="w-20">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="true">Yes</SelectItem>
                        <SelectItem value="false">No</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm text-muted-foreground max-w-48 truncate">
                      {column.sampleValues.join(', ') || 'No samples'}
                    </div>
                  </TableCell>
                </TableRow>)}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Preview */}
      <Card className="border-enterprise-border">
        <CardHeader>
          <CardTitle>Data Preview</CardTitle>
          <CardDescription>First 10 rows of your data</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  {schema.map(col => <TableHead key={col.name}>{col.name}</TableHead>)}
                </TableRow>
              </TableHeader>
              <TableBody>
                {fileData.preview.slice(0, 10).map((row, index) => <TableRow key={index}>
                    {schema.map(col => <TableCell key={col.name} className="max-w-32 truncate">
                        {row[col.name]?.toString() || ''}
                      </TableCell>)}
                  </TableRow>)}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Create Table Action */}
      <Card className="border-enterprise-border">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Plus className="h-5 w-5 text-enterprise-accent" />
            <span>Table Destination</span>
          </CardTitle>
          <CardDescription>
            Choose where to store your data
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <RadioGroup value={destinationType} onValueChange={(value: 'new' | 'existing') => setDestinationType(value)}>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="new" id="new" />
              <Label htmlFor="new" className="flex items-center space-x-2">
                <Plus className="h-4 w-4" />
                <span>Create new table</span>
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="existing" id="existing" />
              <Label htmlFor="existing" className="flex items-center space-x-2">
                <FileUp className="h-4 w-4" />
                <span>Append to existing table</span>
              </Label>
            </div>
          </RadioGroup>

          {destinationType === 'new' && (
            <div className="space-y-2">
              <Label htmlFor="tableName">Table Name</Label>
              <Input
                id="tableName"
                value={tableName}
                onChange={(e) => setTableName(e.target.value)}
                placeholder="Enter table name"
                className="max-w-sm"
              />
              <p className="text-xs text-muted-foreground">
                Use letters, numbers, and underscores only
              </p>
            </div>
          )}

          {destinationType === 'existing' && (
            <div className="space-y-2">
              <Label htmlFor="existingTable">Select Table</Label>
              <Select value={selectedExistingTable} onValueChange={setSelectedExistingTable}>
                <SelectTrigger className="max-w-sm">
                  <SelectValue placeholder="Choose an existing table" />
                </SelectTrigger>
                <SelectContent>
                  {tables.map((table) => (
                    <SelectItem key={table.name} value={table.name}>
                      {table.name} ({table.rowCount.toLocaleString()} rows)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedExistingTable && (() => {
                const compatibility = checkSchemaCompatibility(selectedExistingTable);
                return (
                  <div className={`p-3 rounded-md text-sm ${compatibility.compatible ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
                    {compatibility.compatible ? (
                      <div className="flex items-center space-x-2">
                        <Badge variant="secondary" className="bg-green-100 text-green-800">Compatible</Badge>
                        <span>Schema matches existing table</span>
                      </div>
                    ) : (
                      <div>
                        <div className="flex items-center space-x-2 mb-2">
                          <Badge variant="destructive">Incompatible</Badge>
                          <span>Schema issues found:</span>
                        </div>
                        <ul className="list-disc list-inside space-y-1">
                          {compatibility.issues.map((issue, i) => (
                            <li key={i}>{issue}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          )}

          <div className="pt-4 border-t">
            <Button 
              size="lg" 
              onClick={createTable} 
              disabled={isCreating || !isInitialized || !tableName.trim() || (destinationType === 'existing' && (!selectedExistingTable || !checkSchemaCompatibility(selectedExistingTable).compatible))}
            >
              {isCreating ? 'Creating...' : !isInitialized ? 'Database Initializing...' : destinationType === 'new' ? 'Create Table' : 'Append Data'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>;
};