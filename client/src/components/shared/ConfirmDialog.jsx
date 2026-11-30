import PropTypes from 'prop-types';
import { useState } from 'react';

// material-ui
import Avatar from '@mui/material/Avatar';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// assets
import DeleteOutlined from '@ant-design/icons/DeleteOutlined';

// ==============================|| CONFIRM DIALOG ||============================== //

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmText = 'Delete',
  color = 'error',
  icon: Icon = DeleteOutlined,
  onConfirm,
  onClose
}) {
  const [busy, setBusy] = useState(false);

  const handleConfirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onClose={busy ? undefined : onClose} maxWidth="xs" fullWidth>
      <DialogContent sx={{ mt: 2, my: 1 }}>
        <Stack sx={{ alignItems: 'center', gap: 3.5 }}>
          <Avatar sx={{ width: 72, height: 72, fontSize: '1.75rem', bgcolor: `${color}.lighter`, color: `${color}.main` }}>
            <Icon />
          </Avatar>
          <Stack sx={{ gap: 1.5, textAlign: 'center' }}>
            <Typography variant="h4">{title}</Typography>
            <Typography sx={{ color: 'text.secondary' }}>{message}</Typography>
          </Stack>
          <Stack direction="row" sx={{ gap: 2, width: 1 }}>
            <Button fullWidth onClick={onClose} color="secondary" variant="outlined" disabled={busy}>
              Cancel
            </Button>
            <Button fullWidth color={color} variant="contained" onClick={handleConfirm} disabled={busy} autoFocus>
              {busy ? 'Please wait…' : confirmText}
            </Button>
          </Stack>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}

ConfirmDialog.propTypes = {
  open: PropTypes.bool,
  title: PropTypes.string,
  message: PropTypes.node,
  confirmText: PropTypes.string,
  color: PropTypes.string,
  icon: PropTypes.elementType,
  onConfirm: PropTypes.func,
  onClose: PropTypes.func
};
