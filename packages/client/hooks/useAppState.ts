import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

const useAppState = (state) => {
  const [appState, setAppState] = useState(AppState.currentState);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', setAppState);
    return () => subscription.remove();
  }, []);
  return appState === state;
};

export default useAppState;
