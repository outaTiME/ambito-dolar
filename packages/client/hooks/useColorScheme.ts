import { useColorScheme as useSystemColorScheme } from 'react-native';
import { useSelector } from 'react-redux';

const useColorScheme = () => {
  const appearance = useSelector((state: any) => state.application.appearance);
  const colorScheme = useSystemColorScheme();
  const appColorScheme = appearance ?? colorScheme;
  return appColorScheme;
};

export default useColorScheme;
