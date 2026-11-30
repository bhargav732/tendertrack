import PropTypes from 'prop-types';
import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';

// material-ui
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Link from '@mui/material/Link';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

// project imports
import IconButton from 'components/@extended/IconButton';
import StatusChip from 'components/shared/StatusChip';
import DeadlineChip from 'components/shared/DeadlineChip';
import ConfirmDialog from 'components/shared/ConfirmDialog';
import UserAvatar from 'components/shared/UserAvatar';
import FilePreviewDialog from './FilePreviewDialog';
import UploadFileDialog from './UploadFileDialog';
import DocumentFormDialog from './DocumentFormDialog';
import RejectDialog from './RejectDialog';
import api, { errorMessage, fileUrl } from 'api/client';
import { useSnackbar } from 'contexts/SnackbarContext';
import useAuth from 'hooks/useAuth';
import { DOCUMENT_ACTION_LABEL } from 'utils/constants';

// assets
import MoreOutlined from '@ant-design/icons/MoreOutlined';
import EyeOutlined from '@ant-design/icons/EyeOutlined';
import UploadOutlined from '@ant-design/icons/UploadOutlined';
import EditOutlined from '@ant-design/icons/EditOutlined';
import DeleteOutlined from '@ant-design/icons/DeleteOutlined';
import DownloadOutlined from '@ant-design/icons/DownloadOutlined';
import RollbackOutlined from '@ant-design/icons/RollbackOutlined';
import PaperClipOutlined from '@ant-design/icons/PaperClipOutlined';
import ExclamationCircleOutlined from '@ant-design/icons/ExclamationCircleOutlined';

const CLOSED_TENDER = ['Submitted', 'Won', 'Lost'];

// ==============================|| DOCUMENT TABLE ||============================== //

export default function DocumentTable({ rows, loading, onChanged, showTender = false, tender, emptyState }) {
  const toast = useSnackbar();
  const { isAdmin } = useAuth();

  // One dialog at a time: { kind: 'preview' | 'upload' | 'edit' | 'reject' | 'delete', doc }
  const [dialog, setDialog] = useState(null);
  const [menu, setMenu] = useState(null); // { anchor, doc }
  const [busyId, setBusyId] = useState(null);

  const open = (kind, doc) => {
    setMenu(null);
    setDialog({ kind, doc });
  };
  const closeDialog = () => setDialog(null);

  const changeStatus = async (doc, status, remarks = '') => {
    setMenu(null);
    setBusyId(doc._id);
    try {
      await api.patch(`/documents/${doc._id}/status`, { status, remarks });
      toast.success(`"${doc.name}" → ${status}`);
      onChanged?.();
      return true;
    } catch (err) {
      toast.error(errorMessage(err));
      return false;
    } finally {
      setBusyId(null);
    }
  };

  const deleteDoc = async () => {
    try {
      await api.delete(`/documents/${dialog.doc._id}`);
      toast.success('Document deleted');
      closeDialog();
      onChanged?.();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const isLocked = (doc) => CLOSED_TENDER.includes(tender?.status || doc.tender?.status);

  // The one button shown in the row: the most useful next step for this user
  const primaryAction = (doc) => {
    if (isLocked(doc)) return null;
    const next = doc.nextStatuses || [];
    const busy = busyId === doc._id;

    if (next.includes('Approved')) {
      return (
        <Stack direction="row" sx={{ gap: 1 }}>
          <Button size="small" variant="contained" color="success" disabled={busy} onClick={() => changeStatus(doc, 'Approved')}>
            Approve
          </Button>
          <Button size="small" variant="outlined" color="error" disabled={busy} onClick={() => open('reject', doc)}>
            Reject
          </Button>
        </Stack>
      );
    }
    if (next.includes('Under Review')) {
      return (
        <Button size="small" variant="contained" disabled={busy} onClick={() => changeStatus(doc, 'Under Review')}>
          Start review
        </Button>
      );
    }
    if (doc.status === 'Rejected') {
      return (
        <Button size="small" variant="outlined" color="error" startIcon={<UploadOutlined />} onClick={() => open('upload', doc)}>
          Upload fix
        </Button>
      );
    }
    if (next.includes('Submitted')) {
      return doc.hasFile ? (
        <Button size="small" variant="outlined" disabled={busy} onClick={() => changeStatus(doc, 'Submitted')}>
          Submit
        </Button>
      ) : (
        <Button size="small" variant="outlined" color="secondary" startIcon={<UploadOutlined />} onClick={() => open('upload', doc)}>
          Upload
        </Button>
      );
    }
    return null;
  };

  const tenderFor = (doc) => tender || doc.tender;
  const colCount = showTender ? 6 : 5;

  return (
    <>
      <TableContainer sx={{ width: '100%', overflowX: 'auto', '& td, & th': { whiteSpace: 'nowrap' } }}>
        <Table aria-label="documents table">
          <TableHead>
            <TableRow>
              <TableCell>Document</TableCell>
              {showTender && <TableCell>Tender</TableCell>}
              <TableCell>Deadline</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Uploaded by</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading &&
              [0, 1, 2, 3].map((i) => (
                <TableRow key={i}>
                  {Array.from({ length: colCount }).map((_, j) => (
                    <TableCell key={j}>
                      <Skeleton width={j === 0 ? 180 : 90} />
                    </TableCell>
                  ))}
                </TableRow>
              ))}

            {!loading && rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={colCount} sx={{ border: 0 }}>
                  {emptyState}
                </TableCell>
              </TableRow>
            )}

            {!loading &&
              rows.map((doc) => (
                <TableRow hover key={doc._id} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                  <TableCell>
                    <Stack sx={{ gap: 0.25, maxWidth: 280 }}>
                      <Stack direction="row" sx={{ gap: 0.75, alignItems: 'center' }}>
                        <Typography variant="subtitle1" noWrap title={doc.name}>
                          {doc.name}
                        </Typography>
                        {doc.hasFile && (
                          <Tooltip title={doc.file.originalName}>
                            <PaperClipOutlined style={{ color: 'var(--mui-palette-text-secondary)', fontSize: '0.8rem' }} />
                          </Tooltip>
                        )}
                      </Stack>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        {doc.type}
                      </Typography>
                    </Stack>
                  </TableCell>
                  {showTender && (
                    <TableCell>
                      <Stack sx={{ maxWidth: 240 }}>
                        <Link
                          component={RouterLink}
                          to={`/tenders/${doc.tender?._id}`}
                          variant="body2"
                          underline="hover"
                          noWrap
                          sx={{ color: 'text.primary' }}
                          title={doc.tender?.title}
                        >
                          {doc.tender?.title}
                        </Link>
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                          {doc.tender?.referenceNo}
                        </Typography>
                      </Stack>
                    </TableCell>
                  )}
                  <TableCell>
                    <DeadlineChip deadline={doc.deadline} daysLeft={doc.daysLeft} urgency={doc.urgency} />
                  </TableCell>
                  <TableCell>
                    <Stack direction="row" sx={{ gap: 0.75, alignItems: 'center' }}>
                      <StatusChip status={doc.status} />
                      {doc.status === 'Rejected' && doc.remarks && (
                        <Tooltip title={`Reason: ${doc.remarks}`}>
                          <ExclamationCircleOutlined style={{ color: 'var(--mui-palette-error-main)' }} />
                        </Tooltip>
                      )}
                    </Stack>
                  </TableCell>
                  <TableCell>
                    <Stack direction="row" sx={{ gap: 1, alignItems: 'center' }}>
                      <UserAvatar name={doc.uploadedBy?.name} size={26} />
                      <Typography variant="body2">{doc.uploadedBy?.name}</Typography>
                    </Stack>
                  </TableCell>
                  <TableCell align="right">
                    <Stack direction="row" sx={{ gap: 1, justifyContent: 'flex-end', alignItems: 'center' }}>
                      {primaryAction(doc)}
                      {doc.hasFile && (
                        <Tooltip title="Preview">
                          <IconButton color="secondary" size="small" onClick={() => open('preview', doc)} aria-label="preview file">
                            <EyeOutlined />
                          </IconButton>
                        </Tooltip>
                      )}
                      <IconButton
                        color="secondary"
                        size="small"
                        aria-label="more actions"
                        onClick={(e) => setMenu({ anchor: e.currentTarget, doc })}
                      >
                        <MoreOutlined style={{ transform: 'rotate(90deg)' }} />
                      </IconButton>
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* row "more" menu */}
      <Menu
        anchorEl={menu?.anchor}
        open={Boolean(menu)}
        onClose={() => setMenu(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{ paper: { sx: { minWidth: 200 } } }}
      >
        {menu && [
          menu.doc.hasFile && (
            <MenuItem key="view" onClick={() => open('preview', menu.doc)}>
              <ListItemIcon>
                <EyeOutlined />
              </ListItemIcon>
              <ListItemText>Preview file</ListItemText>
            </MenuItem>
          ),
          menu.doc.hasFile && (
            <MenuItem key="download" component="a" href={fileUrl(menu.doc._id, true)} onClick={() => setMenu(null)}>
              <ListItemIcon>
                <DownloadOutlined />
              </ListItemIcon>
              <ListItemText>Download</ListItemText>
            </MenuItem>
          ),
          !isLocked(menu.doc) && menu.doc.editable && (
            <MenuItem key="upload" onClick={() => open('upload', menu.doc)}>
              <ListItemIcon>
                <UploadOutlined />
              </ListItemIcon>
              <ListItemText>{menu.doc.hasFile ? 'Replace file' : 'Upload file'}</ListItemText>
            </MenuItem>
          ),
          !isLocked(menu.doc) && menu.doc.editable && (
            <MenuItem key="edit" onClick={() => open('edit', menu.doc)}>
              <ListItemIcon>
                <EditOutlined />
              </ListItemIcon>
              <ListItemText>Edit details</ListItemText>
            </MenuItem>
          ),
          !isLocked(menu.doc) && menu.doc.status === 'Submitted' && menu.doc.nextStatuses?.includes('Pending') && (
            <MenuItem key="withdraw" onClick={() => changeStatus(menu.doc, 'Pending', 'Withdrawn before review')}>
              <ListItemIcon>
                <RollbackOutlined />
              </ListItemIcon>
              <ListItemText>Withdraw submission</ListItemText>
            </MenuItem>
          ),
          !isLocked(menu.doc) && menu.doc.status === 'Rejected' && (
            <MenuItem key="pending" onClick={() => changeStatus(menu.doc, 'Pending')}>
              <ListItemIcon>
                <RollbackOutlined />
              </ListItemIcon>
              <ListItemText>{DOCUMENT_ACTION_LABEL.Pending}</ListItemText>
            </MenuItem>
          ),
          !isLocked(menu.doc) && (menu.doc.status !== 'Approved' || isAdmin) && <Divider key="div" />,
          !isLocked(menu.doc) && (menu.doc.status !== 'Approved' || isAdmin) && (
            <MenuItem key="delete" onClick={() => open('delete', menu.doc)} sx={{ color: 'error.main' }}>
              <ListItemIcon sx={{ color: 'error.main' }}>
                <DeleteOutlined />
              </ListItemIcon>
              <ListItemText>Delete</ListItemText>
            </MenuItem>
          ),
          isLocked(menu.doc) && !menu.doc.hasFile && (
            <MenuItem key="locked" disabled>
              <ListItemText>Tender is closed - read only</ListItemText>
            </MenuItem>
          )
        ]}
      </Menu>

      <FilePreviewDialog doc={dialog?.kind === 'preview' ? dialog.doc : null} onClose={closeDialog} />
      <UploadFileDialog doc={dialog?.kind === 'upload' ? dialog.doc : null} onClose={closeDialog} onSaved={onChanged} />
      <RejectDialog
        doc={dialog?.kind === 'reject' ? dialog.doc : null}
        onClose={closeDialog}
        onConfirm={(reason) => changeStatus(dialog.doc, 'Rejected', reason)}
      />
      {dialog?.kind === 'edit' && (
        <DocumentFormDialog open onClose={closeDialog} tender={tenderFor(dialog.doc)} doc={dialog.doc} onSaved={onChanged} />
      )}
      <ConfirmDialog
        open={dialog?.kind === 'delete'}
        title="Delete document?"
        message={`"${dialog?.doc?.name}" and its uploaded file will be permanently removed.`}
        onConfirm={deleteDoc}
        onClose={closeDialog}
      />
    </>
  );
}

DocumentTable.propTypes = {
  rows: PropTypes.array,
  loading: PropTypes.bool,
  onChanged: PropTypes.func,
  showTender: PropTypes.bool,
  tender: PropTypes.object,
  emptyState: PropTypes.node
};
