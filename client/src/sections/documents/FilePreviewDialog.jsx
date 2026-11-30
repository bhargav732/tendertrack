import PropTypes from 'prop-types';

// material-ui
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// project imports
import StatusChip from 'components/shared/StatusChip';
import { fileUrl } from 'api/client';
import { formatBytes } from 'utils/format';

// assets
import DownloadOutlined from '@ant-design/icons/DownloadOutlined';
import ExportOutlined from '@ant-design/icons/ExportOutlined';

// ==============================|| FILE PREVIEW (PDF / image in a modal) ||============================== //

export default function FilePreviewDialog({ doc, onClose }) {
  const open = Boolean(doc);
  const isPdf = doc?.file?.mimeType === 'application/pdf';

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      {doc && (
        <>
          <DialogTitle component="div">
            <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
              <Stack sx={{ minWidth: 0 }}>
                <Typography variant="h5" noWrap>
                  {doc.name}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }} noWrap>
                  {doc.file.originalName} · {formatBytes(doc.file.size)}
                </Typography>
              </Stack>
              <StatusChip status={doc.status} />
            </Stack>
          </DialogTitle>
          <DialogContent dividers sx={{ p: 0, bgcolor: 'grey.100' }}>
            <Box sx={{ height: { xs: '60vh', md: '70vh' }, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {isPdf ? (
                <Box component="iframe" title={doc.name} src={fileUrl(doc._id)} sx={{ width: 1, height: 1, border: 0 }} />
              ) : (
                <Box
                  component="img"
                  alt={doc.name}
                  src={fileUrl(doc._id)}
                  sx={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                />
              )}
            </Box>
          </DialogContent>
          <DialogActions sx={{ px: 3, py: 2 }}>
            <Button color="secondary" onClick={onClose}>
              Close
            </Button>
            <Button variant="outlined" startIcon={<ExportOutlined />} href={fileUrl(doc._id)} target="_blank" rel="noopener">
              Open in new tab
            </Button>
            <Button variant="contained" startIcon={<DownloadOutlined />} href={fileUrl(doc._id, true)}>
              Download
            </Button>
          </DialogActions>
        </>
      )}
    </Dialog>
  );
}

FilePreviewDialog.propTypes = { doc: PropTypes.object, onClose: PropTypes.func };
