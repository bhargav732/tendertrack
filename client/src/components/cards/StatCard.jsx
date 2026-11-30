import PropTypes from 'prop-types';
import { Link as RouterLink } from 'react-router-dom';

// material-ui
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';

// project imports
import MainCard from 'components/MainCard';

// ==============================|| STATISTICS CARD (based on the Mantis analytics card) ||============================== //

export default function StatCard({ color = 'primary', title, count, chip, caption, icon: Icon, to, loading }) {
  return (
    <MainCard
      contentSX={{ p: 2.25 }}
      {...(to && { component: RouterLink, to })}
      sx={{
        display: 'block',
        textDecoration: 'none',
        height: 1,
        transition: 'border-color .2s',
        ...(to && { '&:hover': { borderColor: `${color}.light` } })
      }}
    >
      <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'flex-start', gap: 1 }}>
        <Stack sx={{ gap: 0.5 }}>
          <Typography variant="h6" sx={{ color: 'text.secondary' }}>
            {title}
          </Typography>
          <Stack direction="row" sx={{ alignItems: 'center' }}>
            <Typography variant="h4" sx={{ color: 'text.primary' }}>
              {loading ? <Skeleton width={60} /> : count}
            </Typography>
            {chip && !loading && <Chip variant="combined" color={color} label={chip} sx={{ ml: 1.25 }} size="small" />}
          </Stack>
        </Stack>
        {Icon && (
          <Avatar
            variant="rounded"
            sx={{ bgcolor: `${color}.lighter`, color: `${color}.main`, width: 40, height: 40, fontSize: '1.15rem' }}
          >
            <Icon />
          </Avatar>
        )}
      </Stack>
      <Box sx={{ pt: 2.25 }}>
        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          {loading ? <Skeleton width="70%" /> : caption}
        </Typography>
      </Box>
    </MainCard>
  );
}

StatCard.propTypes = {
  color: PropTypes.string,
  title: PropTypes.string,
  count: PropTypes.node,
  chip: PropTypes.string,
  caption: PropTypes.node,
  icon: PropTypes.elementType,
  to: PropTypes.string,
  loading: PropTypes.bool
};
