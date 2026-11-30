import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

// material-ui
import FormControl from '@mui/material/FormControl';
import InputAdornment from '@mui/material/InputAdornment';
import OutlinedInput from '@mui/material/OutlinedInput';
import Box from '@mui/material/Box';

// assets
import SearchOutlined from '@ant-design/icons/SearchOutlined';

// ==============================|| HEADER CONTENT - SEARCH ||============================== //

export default function Search() {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const [value, setValue] = useState('');

  // Ctrl + K focuses the search box
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const q = value.trim();
    navigate(q ? `/tenders?search=${encodeURIComponent(q)}` : '/tenders');
    setValue('');
    inputRef.current?.blur();
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%', ml: { xs: 0, md: 1 } }}>
      <FormControl sx={{ width: { xs: '100%', md: 280 } }}>
        <OutlinedInput
          size="small"
          id="header-search"
          inputRef={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          startAdornment={
            <InputAdornment position="start" sx={{ mr: -0.5 }}>
              <SearchOutlined />
            </InputAdornment>
          }
          slotProps={{ input: { 'aria-label': 'Search tenders' } }}
          placeholder="Search tenders…  Ctrl + K"
        />
      </FormControl>
    </Box>
  );
}
