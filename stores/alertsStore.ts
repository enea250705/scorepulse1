import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface AlertToggle {
  id: string;
  label: string;
  description: string;
  enabled: boolean;
}

interface CustomRule {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  conditions: any[];
}

interface AlertsState {
  globalAlerts: AlertToggle[];
  customRules: CustomRule[];
  updateGlobalAlert: (id: string, enabled: boolean) => void;
  addCustomRule: (rule: Omit<CustomRule, "id">) => void;
  removeCustomRule: (id: string) => void;
  updateCustomRule: (id: string, updates: Partial<CustomRule>) => void;
}

const defaultGlobalAlerts: AlertToggle[] = [
  {
    id: "goals",
    label: "Goals",
    description: "Get notified when your teams score or concede",
    enabled: true,
  },
  {
    id: "red_cards",
    label: "Red Cards",
    description: "Alert for red cards in your matches",
    enabled: true,
  },
  {
    id: "kickoff",
    label: "Kickoff & Full Time",
    description: "Match start and end notifications",
    enabled: false,
  },
  {
    id: "var",
    label: "VAR Decisions",
    description: "Video Assistant Referee decisions",
    enabled: false,
  },
  {
    id: "lineups",
    label: "Team Lineups",
    description: "When lineups are announced",
    enabled: false,
  },
];

export const useAlerts = create<AlertsState>()(
  persist(
    (set, get) => ({
      globalAlerts: defaultGlobalAlerts,
      customRules: [],
      
      updateGlobalAlert: (id: string, enabled: boolean) => {
        set((state) => ({
          globalAlerts: state.globalAlerts.map(alert =>
            alert.id === id ? { ...alert, enabled } : alert
          )
        }));
      },
      
      addCustomRule: (rule: Omit<CustomRule, "id">) => {
        const id = Date.now().toString();
        set((state) => ({
          customRules: [...state.customRules, { ...rule, id }]
        }));
      },
      
      removeCustomRule: (id: string) => {
        set((state) => ({
          customRules: state.customRules.filter(rule => rule.id !== id)
        }));
      },
      
      updateCustomRule: (id: string, updates: Partial<CustomRule>) => {
        set((state) => ({
          customRules: state.customRules.map(rule =>
            rule.id === id ? { ...rule, ...updates } : rule
          )
        }));
      },
    }),
    {
      name: "alerts-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);