import PropTypes from 'prop-types';

// material-ui
import Avatar from '@mui/material/Avatar';
import Tooltip from '@mui/material/Tooltip';

// project imports
import { initials } from 'utils/format';

const COLORS = ['primary', 'success', 'warning', 'info', 'error', 'secondary'];

// Same name always gets the same colour
const colorFor = (name = '') => COLORS[[...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % COLORS.length];

// ==============================|| USER AVATAR (initials) ||============================== //

export default function UserAvatar({ name = '', size = 32, tooltip = false, sx }) {
  const color = colorFor(name);
  const avatar = (
    <Avatar
      alt={name}
      sx={{ width: size, height: size, fontSize: size * 0.4, fontWeight: 600, bgcolor: `${color}.lighter`, color: `${color}.dark`, ...sx }}
    >
      {initials(name)}
    </Avatar>
  );
  return tooltip ? <Tooltip title={name}>{avatar}</Tooltip> : avatar;
}

UserAvatar.propTypes = { name: PropTypes.string, size: PropTypes.number, tooltip: PropTypes.bool, sx: PropTypes.any };
