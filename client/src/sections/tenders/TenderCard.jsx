import PropTypes from 'prop-types';
import { Link as RouterLink } from 'react-router-dom';

// material-ui
import AvatarGroup from '@mui/material/AvatarGroup';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// project imports
import MainCard from 'components/MainCard';
import StatusChip from 'components/shared/StatusChip';
import DeadlineChip from 'components/shared/DeadlineChip';
import UserAvatar from 'components/shared/UserAvatar';
import { formatINRShort } from 'utils/format';

// assets
import WarningFilled from '@ant-design/icons/WarningFilled';
import BankOutlined from '@ant-design/icons/BankOutlined';

// ==============================|| TENDER CARD (grid view) ||============================== //

export default function TenderCard({ tender }) {
  const team = [tender.createdBy, ...(tender.assignedTo || [])].filter(Boolean);
  const progressColor = tender.progress === 100 ? 'success' : tender.atRisk ? 'error' : 'primary';

  return (
    <MainCard
      content={false}
      boxShadow
      component={RouterLink}
      to={`/tenders/${tender._id}`}
      sx={{
        height: 1,
        display: 'flex',
        flexDirection: 'column',
        textDecoration: 'none',
        transition: 'border-color .2s',
        '&:hover': { borderColor: 'primary.light' }
      }}
    >
      <Stack sx={{ p: 2.5, gap: 1.5, flex: 1 }}>
        <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
          <Typography variant="caption" sx={{ color: 'text.secondary', fontFamily: 'monospace', fontSize: '0.75rem' }} noWrap>
            {tender.referenceNo}
          </Typography>
          <Stack direction="row" sx={{ gap: 0.75 }}>
            {tender.atRisk && <Chip size="small" color="error" variant="light" icon={<WarningFilled />} label="At risk" />}
            <StatusChip status={tender.status} />
          </Stack>
        </Stack>

        <Box>
          <Typography
            variant="h5"
            sx={{
              color: 'text.primary',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              minHeight: 44
            }}
          >
            {tender.title}
          </Typography>
          <Stack direction="row" sx={{ gap: 0.75, alignItems: 'center', mt: 0.75, color: 'text.secondary' }}>
            <BankOutlined style={{ fontSize: '0.8rem' }} />
            <Typography variant="body2" sx={{ color: 'inherit' }} noWrap>
              {tender.organization}
            </Typography>
          </Stack>
        </Box>

        <Box sx={{ mt: 'auto' }}>
          <Stack direction="row" sx={{ justifyContent: 'space-between', mb: 0.75 }}>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              Documents approved
            </Typography>
            <Typography variant="caption" sx={{ fontWeight: 600 }}>
              {tender.docs.approved}/{tender.docs.total} · {tender.progress}%
            </Typography>
          </Stack>
          <LinearProgress variant="determinate" value={tender.progress} color={progressColor} sx={{ height: 6, borderRadius: 3 }} />
        </Box>
      </Stack>

      <Divider />
      <Stack direction="row" sx={{ px: 2.5, py: 1.5, alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
        <DeadlineChip deadline={tender.submissionDeadline} daysLeft={tender.daysLeft} urgency={tender.urgency} />
        <Stack sx={{ alignItems: 'flex-end', gap: 0.5 }}>
          <Typography variant="subtitle1" sx={{ color: 'text.primary' }}>
            {formatINRShort(tender.estimatedValue)}
          </Typography>
          <AvatarGroup max={4} sx={{ '& .MuiAvatar-root': { width: 22, height: 22, fontSize: '0.6rem' } }}>
            {team.map((u) => (
              <UserAvatar key={u._id} name={u.name} size={22} tooltip />
            ))}
          </AvatarGroup>
        </Stack>
      </Stack>
    </MainCard>
  );
}

TenderCard.propTypes = { tender: PropTypes.object };
