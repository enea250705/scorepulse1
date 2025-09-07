import React, { createContext, useContext, useEffect, useState, useMemo } from "react";
import NetInfo from "@react-native-community/netinfo";

interface OfflineContextType {
  isOffline: boolean;
  isConnected: boolean;
}

const OfflineContext = createContext<OfflineContextType>({
  isOffline: false,
  isConnected: true,
});

export function OfflineProvider({ children }: { children: React.ReactNode }) {
  const [isConnected, setIsConnected] = useState(true);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsConnected(state.isConnected ?? false);
    });

    return unsubscribe;
  }, []);

  const value = useMemo(() => ({
    isOffline: !isConnected,
    isConnected,
  }), [isConnected]);

  return (
    <OfflineContext.Provider value={value}>
      {children}
    </OfflineContext.Provider>
  );
}

export const useOffline = () => useContext(OfflineContext);