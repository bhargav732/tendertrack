import PropTypes from 'prop-types';
import { useRef, useState } from 'react';

// material-ui
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// project imports
import IconButton from 'components/@extended/IconButton';
import { ACCEPTED_FILES, MAX_FILE_MB } from 'utils/constants';
import { formatBytes } from 'utils/format';

// assets
import CloudUploadOutlined from '@ant-design/icons/CloudUploadOutlined';
import FilePdfOutlined from '@ant-design/icons/FilePdfOutlined';
import FileImageOutlined from '@ant-design/icons/FileImageOutlined';
import CloseOutlined from '@ant-design/icons/CloseOutlined';

const ALLOWED = ['application/pdf', 'image/jpeg', 'image/png'];

// Checks type and size in the browser first (the server checks again)
export function validateFile(file) {
  if (!file) return null;
  if (!ALLOWED.includes(file.type)) return 'Only PDF, JPG and PNG files are allowed';
  if (file.size > MAX_FILE_MB * 1024 * 1024) return `File is too large (max ${MAX_FILE_MB} MB)`;
  return null;
}

// ==============================|| FILE DROPZONE (drag & drop or click) ||============================== //

export default function FileDropzone({ file, onChange, error }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const pick = (f) => {
    if (f) onChange(f);
  };

  if (file) {
    const Icon = file.type === 'application/pdf' ? FilePdfOutlined : FileImageOutlined;
    return (
      <Stack
        direction="row"
        sx={{ gap: 1.5, alignItems: 'center', p: 1.5, border: '1px solid', borderColor: error ? 'error.main' : 'divider', borderRadius: 1 }}
      >
        <Avatar
          variant="rounded"
          sx={{
            bgcolor: file.type === 'application/pdf' ? 'error.lighter' : 'primary.lighter',
            color: file.type === 'application/pdf' ? 'error.main' : 'primary.main'
          }}
        >
          <Icon />
        </Avatar>
        <Stack sx={{ minWidth: 0, flex: 1 }}>
          <Typography variant="subtitle1" noWrap>
            {file.name}
          </Typography>
          <Typography variant="caption" sx={{ color: error ? 'error.main' : 'text.secondary' }}>
            {error || formatBytes(file.size)}
          </Typography>
        </Stack>
        <IconButton color="secondary" aria-label="remove file" onClick={() => onChange(null)}>
          <CloseOutlined />
        </IconButton>
      </Stack>
    );
  }

  return (
    <Box
      role="button"
      tabIndex={0}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        pick(e.dataTransfer.files?.[0]);
      }}
      sx={{
        p: 3,
        cursor: 'pointer',
        textAlign: 'center',
        borderRadius: 1,
        border: '1px dashed',
        borderColor: dragging ? 'primary.main' : 'secondary.light',
        bgcolor: dragging ? 'primary.lighter' : 'secondary.lighter',
        transition: 'all .2s',
        '&:hover': { borderColor: 'primary.main' },
        '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main' }
      }}
    >
      <input ref={inputRef} type="file" accept={ACCEPTED_FILES} hidden onChange={(e) => pick(e.target.files?.[0])} />
      <Stack sx={{ alignItems: 'center', gap: 1 }}>
        <CloudUploadOutlined style={{ fontSize: '2rem', color: 'var(--mui-palette-primary-main)' }} />
        <Typography variant="subtitle1">
          Drop a file here or{' '}
          <Typography component="span" variant="subtitle1" sx={{ color: 'primary.main', textDecoration: 'underline' }}>
            browse
          </Typography>
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          PDF, JPG or PNG · up to {MAX_FILE_MB} MB
        </Typography>
      </Stack>
    </Box>
  );
}

FileDropzone.propTypes = { file: PropTypes.any, onChange: PropTypes.func, error: PropTypes.string };
