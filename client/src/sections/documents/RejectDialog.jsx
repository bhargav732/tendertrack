import PropTypes from 'prop-types';
import { useState } from 'react';

// material-ui
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormHelperText from '@mui/material/FormHelperText';
import OutlinedInput from '@mui/material/OutlinedInput';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// Common reasons the reviewer can click instead of typing
const QUICK_REASONS = ['Signature or stamp missing', 'Document has expired', 'Wrong file uploaded', 'Scan is not readable'];

// ==============================|| REJECT DOCUMENT (reason required) ||============================== //

export default function RejectDialog({ doc, onClose, onConfirm }) {
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const tooShort = reason.trim().length < 5;

  const close = () => {
    if (busy) return;
    setReason('');
    onClose();
  };

  const confirm = async () => {
    setBusy(true);
    const ok = await onConfirm(reason.trim());
    setBusy(false);
    if (ok) {
      setReason('');
      onClose();
    }
  };

  return (
    <Dialog open={Boolean(doc)} onClose={close} maxWidth="sm" fullWidth>
      <DialogTitle>Reject Document</DialogTitle>
      <DialogContent dividers>
        <Stack sx={{ gap: 2 }}>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Tell the team what needs to be fixed in <b>{doc?.name}</b>. They will see this reason and get a notification.
          </Typography>
          <Stack direction="row" sx={{ gap: 1, flexWrap: 'wrap' }}>
            {QUICK_REASONS.map((r) => (
              <Chip key={r} label={r} size="small" variant="outlined" onClick={() => setReason(r)} />
            ))}
          </Stack>
          <OutlinedInput
            multiline
            minRows={3}
            autoFocus
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Reason for rejection…"
            inputProps={{ maxLength: 500 }}
          />
          <FormHelperText sx={{ mt: -1 }}>At least 5 characters · {reason.length}/500</FormHelperText>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button color="secondary" onClick={close} disabled={busy}>
          Cancel
        </Button>
        <Button variant="contained" color="error" onClick={confirm} disabled={tooShort || busy}>
          {busy ? 'Rejecting…' : 'Reject Document'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

RejectDialog.propTypes = { doc: PropTypes.object, onClose: PropTypes.func, onConfirm: PropTypes.func };
