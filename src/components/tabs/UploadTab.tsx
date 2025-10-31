import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, File, AlertCircle, X } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useTab } from '@/contexts/TabContext';
import { useFile } from '@/contexts/FileContext';
import { parseFile, inferSchema } from '@/utils/schemaInference';
import { toast } from 'sonner';

interface FileValidation {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export const UploadTab: React.FC = () => {
  const { setActiveTab } = useTab();
  const { setFileData } = useFile();
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [validation, setValidation] = useState<FileValidation | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const validateFile = useCallback((file: File): FileValidation => {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Check file size (50MB limit)
    const maxSize = 50 * 1024 * 1024; // 50MB
    if (file.size > maxSize) {
      errors.push(`File size ${(file.size / 1024 / 1024).toFixed(1)}MB exceeds 50MB limit`);
    } else if (file.size > 10 * 1024 * 1024) {
      warnings.push(`Large file detected (${(file.size / 1024 / 1024).toFixed(1)}MB). Processing may take time.`);
    }

    // Check file type
    const supportedExtensions = ['.csv', '.tsv', '.txt', '.xlsx'];
    const extension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
    if (!supportedExtensions.includes(extension)) {
      errors.push(`Unsupported file type "${extension}". Supported types: CSV, TSV, TXT, XLSX`);
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }, []);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      const validation = validateFile(file);
      setUploadedFile(file);
      setValidation(validation);
    }
  }, [validateFile]);

  const handleContinue = async () => {
    if (!uploadedFile || !validation?.isValid) return;
    
    setIsProcessing(true);
    try {
      const { data, headers } = await parseFile(uploadedFile);
      const schema = inferSchema(data, headers);
      
      setFileData({
        file: uploadedFile,
        preview: data.slice(0, 100),
        schema,
        rowCount: data.length
      });
      
      setActiveTab('ingest');
      toast.success(`Parsed ${data.length} rows with ${headers.length} columns`);
    } catch (error) {
      toast.error(`Failed to parse file: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReplaceFile = () => {
    setUploadedFile(null);
    setValidation(null);
  };

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
      'text/tab-separated-values': ['.tsv'],
      'text/plain': ['.txt'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
    },
    maxFiles: 1,
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-heading font-semibold text-foreground tracking-tight-heading">
          Upload Data File
        </h2>
        <p className="text-muted-foreground mt-1">
          Drop a CSV, TSV, Excel, or delimited text file to get started
        </p>
      </div>

      {!uploadedFile ? (
        <Card className="border-enterprise-border">
          <CardContent className="p-0">
            <div
              {...getRootProps()}
              className={`
                border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-all
                ${isDragActive && !isDragReject
                  ? 'border-enterprise-accent bg-enterprise-accent/5'
                  : isDragReject
                  ? 'border-destructive bg-destructive/5'
                  : 'border-enterprise-border hover:border-enterprise-accent/60 hover:bg-enterprise-accent/5'
                }
              `}
            >
              <input {...getInputProps()} />
              <div className="space-y-4">
                <div className="mx-auto w-12 h-12 bg-enterprise-accent/10 rounded-full flex items-center justify-center">
                  <Upload className="h-6 w-6 text-enterprise-accent" />
                </div>
                
                {isDragActive ? (
                  <div>
                    <p className="text-lg font-medium text-enterprise-accent">
                      Drop file here...
                    </p>
                  </div>
                ) : (
                  <div>
                    <p className="text-lg font-medium text-foreground">
                      Drop a CSV/TSV/Excel file here or browse
                    </p>
                    <p className="text-muted-foreground mt-2">
                      Supports .csv, .tsv, .txt (delimited), and .xlsx files up to 50MB
                    </p>
                    <Button variant="outline" className="mt-4">
                      Browse Files
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {/* File Status */}
      {uploadedFile && validation && (
        <Card className="border-enterprise-border">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <File className="h-5 w-5 text-enterprise-accent" />
                <span>File Status</span>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleReplaceFile}
                className="flex items-center space-x-1"
              >
                <X className="h-4 w-4" />
                <span>Replace File</span>
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Name:</span>
                <p className="font-medium">{uploadedFile.name}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Size:</span>
                <p className="font-medium">
                  {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </div>
              <div>
                <span className="text-muted-foreground">Type:</span>
                <p className="font-medium">{uploadedFile.type || 'Unknown'}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Modified:</span>
                <p className="font-medium">
                  {new Date(uploadedFile.lastModified).toLocaleDateString()}
                </p>
              </div>
            </div>

            {/* Validation Results */}
            {validation.errors.length > 0 && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  <div className="space-y-1">
                    {validation.errors.map((error, index) => (
                      <div key={index}>{error}</div>
                    ))}
                  </div>
                </AlertDescription>
              </Alert>
            )}

            {validation.warnings.length > 0 && (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  <div className="space-y-1">
                    {validation.warnings.map((warning, index) => (
                      <div key={index}>{warning}</div>
                    ))}
                  </div>
                </AlertDescription>
              </Alert>
            )}

            {validation.isValid && (
              <div className="pt-4 border-t">
                <Button onClick={handleContinue} disabled={isProcessing}>
                  {isProcessing ? 'Processing...' : 'Continue to Schema Review'}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};