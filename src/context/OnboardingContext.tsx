import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  PropsWithChildren,
  useContext,
  useEffect,
  useState,
} from "react";

const ONBOARDING_KEY = "onboarding_done";

type OnboardingContextValue = {
  done: boolean;
  isLoading: boolean;
  completeOnboarding: () => Promise<void>;
  resetOnboarding: () => Promise<void>;
};

const OnboardingContext = createContext<OnboardingContextValue | undefined>(
  undefined,
);

export function OnboardingProvider({ children }: PropsWithChildren) {
  const [done, setDone] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const saved = await AsyncStorage.getItem(ONBOARDING_KEY);
        if (mounted) setDone(saved === "1");
      } catch (error) {
        console.warn("Could not load onboarding state", error);
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const completeOnboarding = async () => {
    setDone(true);
    await AsyncStorage.setItem(ONBOARDING_KEY, "1");
  };

  const resetOnboarding = async () => {
    setDone(false);
    await AsyncStorage.removeItem(ONBOARDING_KEY);
  };

  return (
    <OnboardingContext.Provider
      value={{ done, isLoading, completeOnboarding, resetOnboarding }}
    >
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  const context = useContext(OnboardingContext);

  if (!context) {
    throw new Error("useOnboarding must be inside OnboardingProvider");
  }

  return context;
}