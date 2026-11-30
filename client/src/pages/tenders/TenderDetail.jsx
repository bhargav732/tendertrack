import PropTypes from 'prop-types';
import { useState } from 'react';
import { Link as RouterLink, useNavigate, useParams } from 'react-router-dom';
import useSWR from 'swr';

// material-ui
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import LinearProgress from '@mui/material/LinearProgress';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// project imports
import MainCard from 'components/MainCard';
import PageHeader from 'components/shared/PageHeader';
import StatusChip from 'components/shared/StatusChip';
import DeadlineChip from 'components/shared/DeadlineChip';
import EmptyState from 'components/shared/EmptyState';
import ConfirmDialog from 'components/shared/ConfirmDialog';
import UserAvatar from 'components/shared/UserAvatar';
import DocumentTable from 'sections/documents/DocumentTable';
import DocumentFormDialog from 'sections/documents/DocumentFormDialog';
import TenderFormDialog from 'sections/tenders/TenderFormDialog';
import ActivityTimeline from 'sections/activity/ActivityTimeline';
import api, { errorMessage, fetcher } from 'api/client';
import { useSnackbar } from 'contexts/SnackbarContext';
import { STATUS_COLOR, TENDER_ACTION_LABEL } from 'utils/constants';
import { formatDate, formatINR } from 'utils/format';

// assets
import PlusOutlined from '@ant-design/icons/PlusOutlined';
import EditOutlined from '@ant-design/icons/EditOutlined';
import DeleteOutlined from '@ant-design/icons/DeleteOutlined';
import DownOutlined from '@ant-design/icons/DownOutlined';
import FileTextOutlined from '@ant-design/icons/FileTextOutlined';
import TrophyOutlined from '@ant-design/icons/TrophyOutlined';
import SendOutlined from '@ant-design/icons/SendOutlined';
import LockOutlined from '@ant-design/icons/LockOutlined';
import SwapOutlined from '@ant-design/icons/SwapOutlined';

function InfoRow({ label, children }) {
  return (
    <Stack direction="row" sx={{ justifyContent: 'space-between', gap: 2, py: 1.25 }}>
      <Typography variant="body2" sx={{ color: 'text.secondary', flexShrink: 0 }}>
        {label}
      </Typography>
      <Box sx={{ textAlign: 'right', minWidth: 0 }}>{children}</Box>
    </Stack>
  );
}

const STATUS_ICON = { Submitted: SendOutlined, Won: TrophyOutlined, Lost: SwapOutlined };

// ==============================|| TENDER DETAIL ||============================== //

export default function TenderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useSnackbar();

  const { data, error, isLoading, mutate } = useSWR(`/tenders/${id}`, fetcher);
  const { data: activity, isLoading: activityLoading, mutate: mutateActivity } = useSWR(`/activity?tender=${id}&limit=15`, fetcher);

  const [dialog, setDialog] = useState(null); // 'edit' | 'addDoc' | 'delete' | {status}
  const [statusMenu, setStatusMenu] = useState(null);

  const refresh = () => {
    mutate();
    mutateActivity();
  };

  if (error) {
    return (
      <MainCard>
        <EmptyState
          icon={FileTextOutlined}
          title="Tender not found"
          message="It may have been deleted, or you don't have access to it."
          action={
            <Button component={RouterLink} to="/tenders" variant="contained">
              Back to tenders
            </Button>
          }
        />
      </MainCard>
    );
  }

  if (isLoading || !data) {
    return (
      <Grid container spacing={2.75}>
        <Grid size={12}>
          <Skeleton width={320} height={44} />
        </Grid>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Skeleton variant="rounded" height={420} />
        </Grid>
        <Grid size={{ xs: 12, lg: 4 }}>
          <Skeleton variant="rounded" height={420} />
        </Grid>
      </Grid>
    );
  }

  const { tender, documents } = data;
  const closed = ['Submitted', 'Won', 'Lost'].includes(tender.status);
  const editable = !['Won', 'Lost'].includes(tender.status);
  const allApproved = tender.docs.total > 0 && tender.docs.approved === tender.docs.total;

  const changeStatus = async (status) => {
    setStatusMenu(null);
    try {
      await api.patch(`/tenders/${tender._id}/status`, { status });
      toast.success(`Tender marked as ${status}`);
      refresh();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const deleteTender = async () => {
    try {
      await api.delete(`/tenders/${tender._id}`);
      toast.success('Tender deleted');
      navigate('/tenders', { replace: true });
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  // Main call-to-action: submitting the tender once all documents are approved
  const canSubmit = tender.nextStatuses.includes('Submitted');
  const otherStatuses = tender.nextStatuses.filter((s) => s !== 'Submitted');

  return (
    <>
      <PageHeader
        title={tender.title}
        subtitle={
          <Stack component="span" direction="row" sx={{ gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
            <Typography component="span" variant="body2" sx={{ fontFamily: 'monospace' }}>
              {tender.referenceNo}
            </Typography>
            <span>·</span>
            <span>{tender.organization}</span>
          </Stack>
        }
        breadcrumbs={[{ label: 'Home', to: '/dashboard' }, { label: 'Tenders', to: '/tenders' }, { label: tender.referenceNo }]}
        action={
          <>
            {editable && (
              <Button variant="outlined" color="secondary" startIcon={<EditOutlined />} onClick={() => setDialog('edit')}>
                Edit
              </Button>
            )}
            {otherStatuses.length > 0 && (
              <Button
                variant="outlined"
                endIcon={<DownOutlined style={{ fontSize: '0.7rem' }} />}
                onClick={(e) => setStatusMenu(e.currentTarget)}
              >
                Change status
              </Button>
            )}
            {canSubmit && (
              <Button
                variant="contained"
                startIcon={<SendOutlined />}
                disabled={!allApproved}
                onClick={() => setDialog({ status: 'Submitted' })}
              >
                Submit Tender
              </Button>
            )}
          </>
        }
      />

      <Menu
        anchorEl={statusMenu}
        open={Boolean(statusMenu)}
        onClose={() => setStatusMenu(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        {otherStatuses.map((s) => {
          const Icon = STATUS_ICON[s] || SwapOutlined;
          return (
            <MenuItem
              key={s}
              onClick={() => (s === 'Won' || s === 'Lost' ? (setStatusMenu(null), setDialog({ status: s })) : changeStatus(s))}
            >
              <ListItemIcon sx={{ color: `${STATUS_COLOR[s]}.main` }}>
                <Icon />
              </ListItemIcon>
              <ListItemText>{TENDER_ACTION_LABEL[s] || s}</ListItemText>
            </MenuItem>
          );
        })}
      </Menu>

      <Grid container spacing={2.75}>
        {/* alerts */}
        {tender.atRisk && (
          <Grid size={12}>
            <Alert severity="error">
              <AlertTitle>This tender is at risk</AlertTitle>
              {tender.docs.overdue > 0
                ? `${tender.docs.overdue} document${tender.docs.overdue > 1 ? 's are' : ' is'} past the deadline and not yet approved.`
                : tender.daysLeft < 0
                  ? 'The submission deadline has passed.'
                  : tender.docs.total === 0
                    ? 'The deadline is close and no documents have been added yet.'
                    : 'The deadline is very close and some documents are still not approved.'}
            </Alert>
          </Grid>
        )}
        {canSubmit && allApproved && (
          <Grid size={12}>
            <Alert
              severity="success"
              action={
                <Button color="success" variant="contained" size="small" onClick={() => setDialog({ status: 'Submitted' })}>
                  Submit now
                </Button>
              }
            >
              All documents are approved. This tender is ready to be submitted.
            </Alert>
          </Grid>
        )}
        {closed && (
          <Grid size={12}>
            <Alert severity="info" icon={<LockOutlined />}>
              This tender is <b>{tender.status.toLowerCase()}</b>. Its documents are locked and can only be viewed.
            </Alert>
          </Grid>
        )}

        {/* left column */}
        <Grid size={{ xs: 12, lg: 8 }}>
          <Stack sx={{ gap: 2.75 }}>
            {/* progress strip */}
            <MainCard>
              <Grid container spacing={3} sx={{ alignItems: 'center' }}>
                <Grid size={{ xs: 12, md: 5 }}>
                  <Stack sx={{ gap: 1 }}>
                    <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
                      <Typography variant="h6" sx={{ color: 'text.secondary' }}>
                        Document progress
                      </Typography>
                      <Typography variant="h3">{tender.progress}%</Typography>
                    </Stack>
                    <LinearProgress
                      variant="determinate"
                      value={tender.progress}
                      color={tender.progress === 100 ? 'success' : tender.atRisk ? 'error' : 'primary'}
                      sx={{ height: 8, borderRadius: 4 }}
                    />
                  </Stack>
                </Grid>
                {[
                  { label: 'Total', value: tender.docs.total, color: 'text.primary' },
                  { label: 'Approved', value: tender.docs.approved, color: 'success.main' },
                  { label: 'Rejected', value: tender.docs.rejected, color: 'error.main' },
                  { label: 'Overdue', value: tender.docs.overdue, color: tender.docs.overdue ? 'error.main' : 'text.primary' }
                ].map((s) => (
                  <Grid key={s.label} size={{ xs: 3, md: 1.75 }}>
                    <Stack sx={{ alignItems: 'center' }}>
                      <Typography variant="h4" sx={{ color: s.color }}>
                        {s.value}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        {s.label}
                      </Typography>
                    </Stack>
                  </Grid>
                ))}
              </Grid>
            </MainCard>

            {/* documents */}
            <MainCard
              title="Documents"
              content={false}
              secondary={
                !closed && (
                  <Button size="small" variant="contained" startIcon={<PlusOutlined />} onClick={() => setDialog('addDoc')}>
                    Add Document
                  </Button>
                )
              }
            >
              <DocumentTable
                rows={documents}
                tender={tender}
                onChanged={refresh}
                emptyState={
                  <EmptyState
                    compact
                    icon={FileTextOutlined}
                    title="No documents yet"
                    message="Add every document this tender needs: certificates, EMD, technical and financial bids."
                    action={
                      !closed && (
                        <Button variant="outlined" startIcon={<PlusOutlined />} onClick={() => setDialog('addDoc')}>
                          Add first document
                        </Button>
                      )
                    }
                  />
                }
              />
            </MainCard>
          </Stack>
        </Grid>

        {/* right column */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <Stack sx={{ gap: 2.75 }}>
            <MainCard title="Tender Details">
              <Stack divider={<Divider />} sx={{ mt: -1.25, mb: -1.25 }}>
                <InfoRow label="Status">
                  <StatusChip status={tender.status} />
                </InfoRow>
                <InfoRow label="Submission deadline">
                  <DeadlineChip deadline={tender.submissionDeadline} daysLeft={tender.daysLeft} urgency={tender.urgency} />
                </InfoRow>
                <InfoRow label="Estimated value">
                  <Typography variant="subtitle1">{formatINR(tender.estimatedValue)}</Typography>
                </InfoRow>
                <InfoRow label="Category">
                  <Chip size="small" label={tender.category} />
                </InfoRow>
                <InfoRow label="Created by">
                  <Stack direction="row" sx={{ gap: 1, alignItems: 'center', justifyContent: 'flex-end' }}>
                    <UserAvatar name={tender.createdBy?.name} size={24} />
                    <Typography variant="body2">{tender.createdBy?.name}</Typography>
                  </Stack>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    on {formatDate(tender.createdAt)}
                  </Typography>
                </InfoRow>
                <InfoRow label="Team">
                  {tender.assignedTo.length === 0 ? (
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      Not assigned
                    </Typography>
                  ) : (
                    <Stack sx={{ gap: 0.75, alignItems: 'flex-end' }}>
                      {tender.assignedTo.map((u) => (
                        <Stack key={u._id} direction="row" sx={{ gap: 1, alignItems: 'center' }}>
                          <UserAvatar name={u.name} size={24} />
                          <Typography variant="body2">{u.name}</Typography>
                        </Stack>
                      ))}
                    </Stack>
                  )}
                </InfoRow>
              </Stack>
              {tender.description && (
                <Box sx={{ mt: 2.5, p: 1.5, bgcolor: 'secondary.lighter', borderRadius: 1 }}>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    Notes
                  </Typography>
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-line' }}>
                    {tender.description}
                  </Typography>
                </Box>
              )}
              {tender.canDelete && (
                <Button fullWidth color="error" startIcon={<DeleteOutlined />} sx={{ mt: 2 }} onClick={() => setDialog('delete')}>
                  Delete tender
                </Button>
              )}
            </MainCard>

            <MainCard title="Activity" content={false}>
              <ActivityTimeline items={activity?.items} loading={activityLoading} dense />
            </MainCard>
          </Stack>
        </Grid>
      </Grid>

      {/* dialogs */}
      {dialog === 'edit' && <TenderFormDialog open onClose={() => setDialog(null)} tender={tender} onSaved={refresh} />}
      {dialog === 'addDoc' && <DocumentFormDialog open onClose={() => setDialog(null)} tender={tender} onSaved={refresh} />}
      <ConfirmDialog
        open={dialog === 'delete'}
        title="Delete this tender?"
        message={`"${tender.title}" and all ${tender.docs.total} of its documents will be permanently deleted.`}
        onConfirm={deleteTender}
        onClose={() => setDialog(null)}
      />
      <ConfirmDialog
        open={Boolean(dialog?.status)}
        title={dialog?.status === 'Submitted' ? 'Submit this tender?' : `Mark tender as ${dialog?.status}?`}
        message={
          dialog?.status === 'Submitted'
            ? 'Confirm that the bid has been submitted to the issuing organization. All documents will be locked.'
            : dialog?.status === 'Won'
              ? 'Congratulations! This records the tender as won and closes it.'
              : 'This records the tender as lost and closes it.'
        }
        confirmText={dialog?.status === 'Submitted' ? 'Yes, submit' : `Mark ${dialog?.status}`}
        color={dialog?.status === 'Lost' ? 'error' : dialog?.status === 'Won' ? 'success' : 'primary'}
        icon={STATUS_ICON[dialog?.status] || SendOutlined}
        onConfirm={async () => {
          await changeStatus(dialog.status);
          setDialog(null);
        }}
        onClose={() => setDialog(null)}
      />
    </>
  );
}

InfoRow.propTypes = { label: PropTypes.string, children: PropTypes.node };
