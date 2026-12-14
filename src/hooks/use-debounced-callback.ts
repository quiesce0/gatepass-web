import { useEffect, useRef } from "react";

export const useDebouncedCallback = <Args extends unknown[]>(
  callback: (...args: Args) => void,
  delay = 400,
) => {
  const timerRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  });

  const cancel = () => {
    clearTimeout(timerRef.current);
  };

  useEffect(() => cancel, []);

  const debounced = (...args: Args) => {
    cancel();
    timerRef.current = setTimeout(() => callbackRef.current(...args), delay);
  };

  return { debounced, cancel };
};
