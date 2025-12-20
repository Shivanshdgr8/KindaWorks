import { createContext, useContext, useMemo, useState } from 'react';

const SearchContext = createContext({
  query: '',
  setQuery: () => { },
});

export const SearchProvider = ({ children }) => {
  const [query, setQuery] = useState('');

  const value = useMemo(() => ({ query, setQuery }), [query]);

  return <SearchContext.Provider value={value}>{children}</SearchContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useSearch = () => useContext(SearchContext);


