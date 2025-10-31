import * as Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { ColumnSchema } from '@/contexts/FileContext';

export const parseFile = async (file: File): Promise<{ data: any[], headers: string[] }> => {
  const extension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
  
  if (extension === '.xlsx') {
    return parseExcel(file);
  } else {
    return parseCSV(file);
  }
};

const parseCSV = (file: File): Promise<{ data: any[], headers: string[] }> => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.errors.length > 0) {
          reject(new Error(results.errors.map(e => e.message).join(', ')));
          return;
        }
        resolve({
          data: results.data as any[],
          headers: results.meta.fields || []
        });
      },
      error: reject
    });
  });
};

const parseExcel = async (file: File): Promise<{ data: any[], headers: string[] }> => {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  
  const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
  const headers = jsonData[0] as string[];
  const data = jsonData.slice(1).map(row => {
    const obj: any = {};
    headers.forEach((header, index) => {
      obj[header] = (row as any[])[index] || null;
    });
    return obj;
  });
  
  return { data, headers };
};

export const inferSchema = (data: any[], headers: string[]): ColumnSchema[] => {
  return headers.map(header => {
    const values = data.slice(0, 1000).map(row => row[header]).filter(v => v !== null && v !== undefined && v !== '');
    const sampleValues = values.slice(0, 5).map(v => String(v));
    
    return {
      name: header,
      type: inferColumnType(values),
      nullable: values.length < data.slice(0, 1000).length,
      sampleValues
    };
  });
};

const inferColumnType = (values: any[]): ColumnSchema['type'] => {
  if (values.length === 0) return 'VARCHAR';
  
  // Check for boolean
  const booleanValues = values.filter(v => 
    String(v).toLowerCase() === 'true' || 
    String(v).toLowerCase() === 'false' ||
    v === 1 || v === 0
  );
  if (booleanValues.length === values.length && values.length > 0) {
    return 'BOOLEAN';
  }
  
  // Check for date/timestamp
  const dateValues = values.filter(v => {
    const dateStr = String(v);
    return !isNaN(Date.parse(dateStr)) && dateStr.match(/\d{4}-\d{2}-\d{2}|\d{2}\/\d{2}\/\d{4}/);
  });
  if (dateValues.length > values.length * 0.8) {
    const hasTime = values.some(v => String(v).includes(':'));
    return hasTime ? 'TIMESTAMP' : 'DATE';
  }
  
  // Check for integer
  const integerValues = values.filter(v => {
    const num = Number(v);
    return !isNaN(num) && Number.isInteger(num);
  });
  if (integerValues.length === values.length && values.length > 0) {
    return 'INTEGER';
  }
  
  // Check for double
  const numberValues = values.filter(v => !isNaN(Number(v)));
  if (numberValues.length === values.length && values.length > 0) {
    return 'DOUBLE';
  }
  
  return 'VARCHAR';
};