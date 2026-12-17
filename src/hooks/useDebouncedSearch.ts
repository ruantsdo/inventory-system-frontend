import { useDebouncedValue } from "@mantine/hooks";
import { useCallback, useEffect, useRef, useState } from "react";

export function useDebouncedSearch(
  value: string,
  onDebouncedChange: (nextValue: string) => void,
  delay = 500,
) {
  const [localSearch, setLocalSearch] = useState(value);
  const [debounced] = useDebouncedValue(localSearch, delay);
  const lastEmittedRef = useRef(value);

  useEffect(() => {
    if (debounced !== lastEmittedRef.current) {
      lastEmittedRef.current = debounced;
      onDebouncedChange(debounced);
    }
  }, [debounced, onDebouncedChange]);

  const clearLocalSearch = useCallback(() => {
    lastEmittedRef.current = "";
    setLocalSearch("");
  }, []);

  return {
    localSearch,
    setLocalSearch,
    clearLocalSearch,
  };
}
