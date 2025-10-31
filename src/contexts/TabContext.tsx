import React, { createContext, useContext, useState } from 'react';

interface TabContextType {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  setQueryAndExecute: (query: string) => void;
  pendingQuery: string | null;
  clearPendingQuery: () => void;
}

const TabContext = createContext<TabContextType | null>(null);

export const useTab = () => {
  const context = useContext(TabContext);
  if (!context) {
    throw new Error('useTab must be used within a TabProvider');
  }
  return context;
};

export const TabProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState('upload');
  const [pendingQuery, setPendingQuery] = useState<string | null>(null);

  const setQueryAndExecute = (query: string) => {
    setPendingQuery(query);
    setActiveTab('query');
  };

  const value = {
    activeTab,
    setActiveTab,
    setQueryAndExecute,
    pendingQuery,
    clearPendingQuery: () => setPendingQuery(null),
  };

  return (
    <TabContext.Provider value={value}>
      {children}
    </TabContext.Provider>
  );
};