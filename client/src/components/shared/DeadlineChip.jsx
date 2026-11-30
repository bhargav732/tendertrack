import PropTypes from 'prop-types';

// material-ui
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

// project imports
import { URGENCY_COLOR } from 'utils/constants';
import { daysLeftLabel, formatDate } from 'utils/format';

// assets
import ClockCircleOutlined from '@ant-design/icons/ClockCircleOutlined';
import WarningOutlined from '@ant-design/icons/WarningOutlined';
import CheckCircleOutlined from '@ant-design/icons/CheckCircleOutlined';

// ==============================|| DEADLINE (date + countdown) ||============================== //

export default function DeadlineChip({ deadline, daysLeft, urgency, showDate = true }) {
  const color = URGENCY_COLOR[urgency] || 'secondary';
  const Icon =
    urgency === 'Done' ? CheckCircleOutlined : urgency === 'Overdue' || urgency === 'Critical' ? WarningOutlined : ClockCircleOutlined;
  const label = urgency === 'Done' ? 'Completed' : daysLeftLabel(daysLeft);

  return (
    <Tooltip title={`Deadline: ${formatDate(deadline)}`} placement="top" disableInteractive>
      <Stack sx={{ gap: 0.25, minWidth: 0 }}>
        {showDate && <Typography variant="body2">{formatDate(deadline)}</Typography>}
        <Stack direction="row" sx={{ gap: 0.5, alignItems: 'center', color: urgency === 'Done' ? 'text.secondary' : `${color}.main` }}>
          <Icon style={{ fontSize: '0.75rem' }} />
          <Typography variant="caption" sx={{ fontWeight: urgency === 'Overdue' ? 600 : 500, color: 'inherit' }} noWrap>
            {label}
          </Typography>
        </Stack>
      </Stack>
    </Tooltip>
  );
}

DeadlineChip.propTypes = {
  deadline: PropTypes.oneOfType([PropTypes.string, PropTypes.instanceOf(Date)]),
  daysLeft: PropTypes.number,
  urgency: PropTypes.string,
  showDate: PropTypes.bool
};
