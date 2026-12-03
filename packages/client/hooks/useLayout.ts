import { useState } from 'react';

const useLayout = () => {
  const [{ width, height }, setLayout] = useState({ width: 0, height: 0 });
  const onLayout = (event) => setLayout(event.nativeEvent.layout);
  return { onLayout, width, height };
};

export default useLayout;
