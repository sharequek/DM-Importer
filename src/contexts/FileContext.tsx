import React, { createContext, useContext, useState } from 'react';

export interface ColumnSchema {
  name: string;
  type: 'VARCHAR' | 'INTEGER' | 'DOUBLE' | 'BOOLEAN' | 'DATE' | 'TIMESTAMP';
  nullable: boolean;
  sampleValues: string[];
}

export interface FileData {
  file: File;
  preview: any[];
  schema: ColumnSchema[];
  rowCount: number;
}

interface FileContextType {
  fileData: FileData | null;
  setFileData: (data: FileData | null) => void;
}

const FileContext = createContext<FileContextType | null>(null);

export const useFile = () => {
  const context = useContext(FileContext);
  if (!context) {
    throw new Error('useFile must be used within a FileProvider');
  }
  return context;
};

export const FileProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [fileData, setFileData] = useState<FileData | null>(null);

  return (
    <FileContext.Provider value={{ fileData, setFileData }}>
      {children}
    </FileContext.Provider>
  );
};