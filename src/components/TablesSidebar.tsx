import React, { useState } from 'react';
import { ChevronDown, ChevronRight, Table, Database, MoreVertical, Trash2, Copy, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useDuckDB } from '@/contexts/DatabaseContext';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator 
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export const TablesSidebar: React.FC = () => {
  const { tables, isInitialized, executeQuery, refreshTables } = useDuckDB();
  const { toast } = useToast();
  const [expandedTables, setExpandedTables] = useState<Set<string>>(new Set());
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [tableToDelete, setTableToDelete] = useState<string | null>(null);

  if (!isInitialized) {
    return (
      <div className="p-4 space-y-4">
        <div className="flex items-center space-x-2">
          <Database className="h-4 w-4 text-muted-foreground animate-spin" />
          <span className="text-sm text-muted-foreground">Initializing database...</span>
        </div>
      </div>
    );
  }

  const toggleTable = (tableName: string) => {
    const newExpanded = new Set(expandedTables);
    if (newExpanded.has(tableName)) {
      newExpanded.delete(tableName);
    } else {
      newExpanded.add(tableName);
    }
    setExpandedTables(newExpanded);
  };

  const copyToClipboard = async (text: string, description: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: "Copied to clipboard",
        description: description
      });
    } catch (error) {
      toast({
        title: "Failed to copy",
        description: "Could not copy to clipboard",
        variant: "destructive"
      });
    }
  };

  const handleCopyTableName = (tableName: string) => {
    copyToClipboard(tableName, `Table name: ${tableName}`);
  };

  const handleCopySelectStatement = (tableName: string) => {
    const selectStatement = `SELECT * FROM "${tableName}";`;
    copyToClipboard(selectStatement, selectStatement);
  };

  const handleDeleteTable = (tableName: string) => {
    setTableToDelete(tableName);
    setDeleteDialogOpen(true);
  };

  const confirmDeleteTable = async () => {
    if (!tableToDelete || !executeQuery) return;
    
    try {
      await executeQuery(`DROP TABLE "${tableToDelete}"`);
      await refreshTables();
      toast({
        title: "Table Deleted",
        description: `Table "${tableToDelete}" has been deleted successfully`
      });
    } catch (error) {
      toast({
        title: "Delete Failed",
        description: error instanceof Error ? error.message : "Could not delete table",
        variant: "destructive"
      });
    } finally {
      setDeleteDialogOpen(false);
      setTableToDelete(null);
    }
  };

  if (!isInitialized) {
    return (
      <div className="p-4">
        <div className="flex items-center space-x-2 text-muted-foreground">
          <Database className="h-4 w-4 animate-pulse" />
          <span className="text-sm">Initializing database...</span>
        </div>
      </div>
    );
  }

  if (tables.length === 0) {
    return (
      <div className="p-4">
        <div className="text-center text-muted-foreground">
          <Database className="h-8 w-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm font-medium">Tables</p>
          <p className="text-xs mt-1">No tables created yet</p>
          <p className="text-xs">Upload and ingest a file to create your first table</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="p-2">
        {tables.map((table) => {
          const isExpanded = expandedTables.has(table.name);
          return (
            <div key={table.name} className="mb-2">
              <div className="flex items-center">
                <Button
                  variant="ghost"
                  className="flex-1 justify-start px-2 py-1 h-auto hover:bg-secondary"
                  onClick={() => toggleTable(table.name)}
                >
                  <div className="flex items-center space-x-2 w-full">
                    {isExpanded ? (
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    )}
                    <Table className="h-4 w-4 text-enterprise-accent" />
                    <span className="flex-1 text-left font-medium text-sm truncate">
                      {table.name}
                    </span>
                    <Badge variant="secondary" className="text-xs px-1 py-0">
                      {table.rowCount.toLocaleString()}
                    </Badge>
                  </div>
                </Button>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      className="h-8 w-8 p-0 hover:bg-secondary"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem onClick={() => handleCopyTableName(table.name)}>
                      <Copy className="h-4 w-4 mr-2" />
                      Copy table name
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleCopySelectStatement(table.name)}>
                      <FileText className="h-4 w-4 mr-2" />
                      Copy SELECT statement
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem 
                      onClick={() => handleDeleteTable(table.name)}
                      className="text-destructive focus:text-destructive"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete table
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>

              {isExpanded && (
                <div className="ml-6 mt-1 space-y-1">
                  {table.columns.map((column) => (
                    <div
                      key={column.name}
                      className="flex items-center justify-between px-2 py-1 text-xs bg-secondary/50 rounded"
                    >
                      <span className="text-foreground font-medium truncate">
                        {column.name}
                      </span>
                      <span className="text-muted-foreground font-mono text-xs ml-2">
                        {column.type.toLowerCase()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Table</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the table "{tableToDelete}"? This action cannot be undone and all data in the table will be permanently lost.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmDeleteTable}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete Table
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};