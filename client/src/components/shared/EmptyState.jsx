import PropTypes from 'prop-types';

// material-ui
import Avatar from '@mui/material/Avatar';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// assets
import InboxOutlined from '@ant-design/icons/InboxOutlined';

// ==============================|| EMPTY STATE ||============================== //

export default function EmptyState({ icon: Icon = InboxOutlined, title = 'Nothing here yet', message, action, compact = false }) {
  return (
    <Stack sx={{ alignItems: 'center', textAlign: 'center', gap: 1.25, py: compact ? 3 : 6, px: 2 }}>
      <Avatar
        sx={{
          width: compact ? 44 : 60,
          height: compact ? 44 : 60,
          bgcolor: 'primary.lighter',
          color: 'primary.main',
          fontSize: compact ? '1.25rem' : '1.6rem'
        }}
      >
        <Icon />
      </Avatar>
      <Typography variant={compact ? 'subtitle1' : 'h5'}>{title}</Typography>
      {message && (
        <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: 360 }}>
          {message}
        </Typography>
      )}
      {action && <Stack sx={{ mt: 1 }}>{action}</Stack>}
    </Stack>
  );
}

EmptyState.propTypes = {
  icon: PropTypes.elementType,
  title: PropTypes.string,
  message: PropTypes.node,
  action: PropTypes.node,
  compact: PropTypes.bool
};
