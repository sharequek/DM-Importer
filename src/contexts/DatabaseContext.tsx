import React, { createContext, useContext, useEffect, useState } from 'react';
import * as duckdb from '@duckdb/duckdb-wasm';

interface Table {
  name: string;
  columns: { name: string; type: string }[];
  rowCount: number;
}

interface DatabaseContextType {
  db: duckdb.AsyncDuckDB | null;
  connection: duckdb.AsyncDuckDBConnection | null;
  tables: Table[];
  isInitialized: boolean;
  refreshTables: () => Promise<void>;
  executeQuery: (query: string) => Promise<any>;
}

const DatabaseContext = createContext<DatabaseContextType | null>(null);

export const useDuckDB = () => {
  const context = useContext(DatabaseContext);
  console.log('useDuckDB called, context:', !!context);
  if (!context) {
    throw new Error('useDuckDB must be used within a DatabaseProvider');
  }
  return context;
};

export const DatabaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  console.log('DatabaseProvider instantiated');
  const [db, setDb] = useState<duckdb.AsyncDuckDB | null>(null);
  const [connection, setConnection] = useState<duckdb.AsyncDuckDBConnection | null>(null);
  const [tables, setTables] = useState<Table[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    initializeDatabase();
  }, []);

  const initializeDatabase = async () => {
    try {
      console.log('🔄 Starting DuckDB initialization...');
      console.log('🌍 Environment check:', {
        isDev: window.location.hostname === 'localhost' || window.location.hostname.includes('lovableproject.com'),
        isPreview: window.location.hostname.includes('lovable.app'),
        hostname: window.location.hostname,
        indexedDBAvailable: 'indexedDB' in window,
        webWorkerSupport: 'Worker' in window
      });
      
      // Force EH bundle first to avoid _setThrew errors
      console.log('📦 Trying DuckDB EH bundle for proper exception handling...');
      let bundle;
      try {
        bundle = await duckdb.selectBundle({
          mvp: {
            mainModule: 'https://cdn.jsdelivr.net/npm/@duckdb/duckdb-wasm@1.30.0/dist/duckdb-mvp.wasm',
            mainWorker: '/duckdb-browser-mvp.worker.js',
          },
          eh: {
            mainModule: 'https://cdn.jsdelivr.net/npm/@duckdb/duckdb-wasm@1.30.0/dist/duckdb-eh.wasm',
            mainWorker: '/duckdb-browser-eh.worker.js',
          }
        });
        console.log('✅ Bundle selected:', bundle.mainWorker?.includes('eh') ? 'EH (Exception Handling)' : 'MVP (Basic)');
      } catch (ehError) {
        console.error('❌ Bundle selection failed:', ehError);
        console.log('📦 Falling back to MVP only...');
        bundle = await duckdb.selectBundle({
          mvp: {
            mainModule: 'https://cdn.jsdelivr.net/npm/@duckdb/duckdb-wasm@1.30.0/dist/duckdb-mvp.wasm',
            mainWorker: '/duckdb-browser-mvp.worker.js',
          }
        });
        console.log('⚠️ Using MVP bundle - may have _setThrew errors');
      }
      
      console.log('📦 Bundle selected:', bundle);
      console.log('👷 Creating worker with URL:', bundle.mainWorker);
      
      // Add worker debugging
      if (bundle.mainWorker?.includes('eh')) {
        console.log('🎯 Using Exception Handling worker - should fix _setThrew error');
      } else {
        console.log('⚠️ Using MVP worker - may encounter _setThrew errors');
      }
      
      const worker = new Worker(bundle.mainWorker!);
      
      // Add worker error handling
      worker.onerror = (error) => {
        console.error('❌ Worker error:', error);
        throw error;
      };
      
      const logger = new duckdb.ConsoleLogger();
      const duckDB = new duckdb.AsyncDuckDB(logger, worker);
      
      console.log('⚡ Instantiating DuckDB with module:', bundle.mainModule);
      await duckDB.instantiate(bundle.mainModule);
      
      console.log('🔗 Connecting to database...');
      const conn = await duckDB.connect();

      console.log('✅ DuckDB initialized successfully!');
      setDb(duckDB);
      setConnection(conn);
      setIsInitialized(true);
      
      await refreshTables();
    } catch (error) {
      console.error('❌ Failed to initialize DuckDB:', error);
      // Do NOT set isInitialized to true if there's an error
      setIsInitialized(false);
      setDb(null);
      setConnection(null);
    }
  };

  const refreshTables = async () => {
    if (!connection) return;

    try {
      const result = await connection.query("PRAGMA show_tables");
      const tableRows = result.toArray();
      
      const newTables: Table[] = [];
      
      for (const row of tableRows) {
        const tableName = row.name as string;
        
        // Get column info
        const columnsResult = await connection.query(`PRAGMA table_info('${tableName}')`);
        const columns = columnsResult.toArray().map((col: any) => ({
          name: col.name as string,
          type: col.type as string,
        }));
        
        // Get row count
        const countResult = await connection.query(`SELECT COUNT(*) as count FROM "${tableName}"`);
        const rowCount = countResult.toArray()[0]?.count as number || 0;
        
        newTables.push({
          name: tableName,
          columns,
          rowCount,
        });
      }
      
      setTables(newTables);
    } catch (error) {
      console.error('Failed to refresh tables:', error);
    }
  };

  const executeQuery = async (query: string) => {
    if (!connection || !isInitialized) {
      throw new Error('Database not initialized');
    }
    
    try {
      const result = await connection.query(query);
      return result.toArray();
    } catch (error) {
      console.error('Query execution failed:', error);
      
      // Enhanced error handling for WASM issues
      if (error instanceof Error && error.message.includes('_setThrew')) {
        throw new Error('WebAssembly execution error. The database bundle may be incompatible. Try refreshing the page.');
      }
      
      throw error;
    }
  };

  return (
    <DatabaseContext.Provider
      value={{
        db,
        connection,
        tables,
        isInitialized,
        refreshTables,
        executeQuery,
      }}
    >
      {children}
    </DatabaseContext.Provider>
  );
};