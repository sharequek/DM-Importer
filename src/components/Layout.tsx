import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Info } from 'lucide-react';
import { TablesSidebar } from './TablesSidebar';
import { UploadTab } from './tabs/UploadTab';
import { IngestTab } from './tabs/IngestTab';
import { QueryTab } from './tabs/QueryTab';
import { useTab } from '@/contexts/TabContext';
import { useDuckDB } from '@/contexts/DatabaseContext';
export const Layout: React.FC = () => {
  const {
    activeTab,
    setActiveTab
  } = useTab();
  const {
    isInitialized
  } = useDuckDB();
  return <div className="min-h-screen bg-enterprise-bg font-body flex flex-col">
      {/* Header */}
      <header className="bg-card border-b border-enterprise-border flex-shrink-0">
        <div className="px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-heading font-semibold text-foreground tracking-tight-heading">Data Marketplace Importer</h1>
            <p className="text-sm text-muted-foreground mt-1">Data import and SQL query tool</p>
          </div>
          
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
                <Info className="h-4 w-4" />
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle className="font-heading">About This Tool</DialogTitle>
                <DialogDescription>
                  Learn about the Data Marketplace Importer prototype and its capabilities.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 text-sm">
                <div>
                  <h3 className="font-medium font-heading text-foreground mb-2">What This Tool Does</h3>
                  <p className="text-muted-foreground">
                    This is a prototype web application that allows financial services professionals to quickly import structured data files 
                    (CSV, TSV, Excel) and make them queryable via SQL. You can drag and drop files, validate their structure, 
                    infer column data types, and then run SQL queries against your imported tables.
                  </p>
                </div>
                
                <div>
                  <h3 className="font-medium font-heading text-foreground mb-2">The Problem We're Solving</h3>
                  <p className="text-muted-foreground">
                    Currently, analysts spend significant time manually preparing and importing data from various sources before 
                    they can perform analysis. This tool streamlines that process by providing immediate SQL access to uploaded files 
                    with intelligent schema detection and validation.
                  </p>
                </div>
                
                <div>
                  <h3 className="font-medium font-heading text-foreground mb-2">Future Vision</h3>
                  <p className="text-muted-foreground">
                    The ideal state for this internal application will integrate with our enterprise infrastructure - 
                    automatically storing files in Amazon S3 and making them queryable through Starburst. This will enable 
                    users to join their uploaded data with existing enterprise datasets, creating a unified data marketplace 
                    where analysts can combine multiple sources for comprehensive analysis.
                  </p>
                </div>
                
                <div>
                  <h3 className="font-medium font-heading text-foreground mb-2">Current Prototype Features</h3>
                  <ul className="text-muted-foreground list-disc list-inside space-y-1">
                    <li>Drag & drop file upload with validation</li>
                    <li>Automatic schema inference with manual overrides</li>
                    <li>Create new tables or append to existing ones</li>
                    <li>Full SQL query interface with results export</li>
                    <li>Local browser storage</li>
                  </ul>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      <div className="flex flex-1 min-h-0">
        {/* Sidebar */}
        <aside className="w-80 bg-card border-r border-enterprise-border flex flex-col flex-shrink-0">
          <div className="p-4 border-b border-enterprise-border flex-shrink-0 py-[14px]">
            <h2 className="font-heading font-medium text-foreground">My Tables</h2>
            <p className="text-xs text-muted-foreground mt-1">Starburst Schema: datalake.cw_mo</p>
          </div>
          <div className="flex-1 min-h-0 overflow-auto">
            <TablesSidebar />
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
            <div className="px-6 py-4 border-b border-enterprise-border">
              <TabsList className="grid w-full grid-cols-3 max-w-md">
                <TabsTrigger value="upload">Upload</TabsTrigger>
                <TabsTrigger value="ingest">Ingest</TabsTrigger>
                <TabsTrigger value="query">Query</TabsTrigger>
              </TabsList>
            </div>

            <div className="flex-1 p-6 overflow-auto">
              <TabsContent value="upload" className="mt-0 h-full">
                <UploadTab />
              </TabsContent>
              <TabsContent value="ingest" className="mt-0 h-full">
                <IngestTab />
              </TabsContent>
              <TabsContent value="query" className="mt-0 h-full">
                <QueryTab />
              </TabsContent>
            </div>
          </Tabs>
        </main>
      </div>
    </div>;
};