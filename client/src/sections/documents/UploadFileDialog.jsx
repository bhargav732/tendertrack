import PropTypes from 'prop-types';
import { useState } from 'react';

// material-ui
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// project imports
import FileDropzone, { validateFile } from 'components/shared/FileDropzone';
import api, { errorMessage } from 'api/client';
import { useSnackbar } from 'contexts/SnackbarContext';

// ==============================|| UPLOAD / REPLACE FILE ||============================== //

export default function UploadFileDialog({ doc, onClose, onSaved }) {
  const toast = useSnackbar();
  const [file, setFile] = useState(null);
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const fileError = validateFile(file);

  const close = () => {
    if (busy) return;
    setFile(null);
    setError('');
    setProgress(0);
    onClose();
  };

  const upload = async () => {
    setBusy(true);
    setError('');
    try {
      const form = new FormData();
      form.append('file', file);
      const res = await api.put(`/documents/${doc._id}/file`, form, {
        onUploadProgress: (e) => e.total && setProgress(Math.round((e.loaded / e.total) * 100))
      });
      toast.success(doc.status === 'Rejected' ? 'New file uploaded - document moved back to Pending' : 'File uploaded');
      onSaved?.(res.data.document);
      setBusy(false);
      close();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <Dialog open={Boolean(doc)} onClose={close} maxWidth="sm" fullWidth>
      <DialogTitle>{doc?.hasFile ? 'Replace File' : 'Upload File'}</DialogTitle>
      <DialogContent dividers>
        <Stack sx={{ gap: 2 }}>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {doc?.name}
          </Typography>
          {doc?.status === 'Rejected' && (
            <Alert severity="warning">
              Rejected: {doc.remarks || 'no reason given'}. Uploading a corrected file moves the document back to Pending.
            </Alert>
          )}
          {error && <Alert severity="error">{error}</Alert>}
          <FileDropzone file={file} onChange={setFile} error={fileError} />
          {busy && <LinearProgress variant="determinate" value={progress} />}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button color="secondary" onClick={close} disabled={busy}>
          Cancel
        </Button>
        <Button variant="contained" onClick={upload} disabled={!file || Boolean(fileError) || busy}>
          {busy ? `Uploading ${progress}%` : 'Upload'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

UploadFileDialog.propTypes = { doc: PropTypes.object, onClose: PropTypes.func, onSaved: PropTypes.func };
