import { useAppState as useCommunityAppState } from '@react-native-community/hooks';

const useAppState = (state) => useCommunityAppState() === state;

export default useAppState;
