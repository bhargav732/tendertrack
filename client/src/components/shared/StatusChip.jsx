import PropTypes from 'prop-types';

// material-ui
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// project imports
import Dot from 'components/@extended/Dot';
import { STATUS_COLOR } from 'utils/constants';

// ==============================|| STATUS CHIP ||============================== //

// variant="dot" renders the template's table style (coloured dot + text)
export default function StatusChip({ status, variant = 'chip', size = 'small' }) {
  const color = STATUS_COLOR[status] || 'secondary';

  if (variant === 'dot') {
    return (
      <Stack direction="row" sx={{ gap: 1, alignItems: 'center' }}>
        <Dot color={color} />
        <Typography variant="body2">{status}</Typography>
      </Stack>
    );
  }

  return <Chip variant="light" color={color} label={status} size={size} sx={{ fontWeight: 500 }} />;
}

StatusChip.propTypes = { status: PropTypes.string, variant: PropTypes.oneOf(['chip', 'dot']), size: PropTypes.string };
