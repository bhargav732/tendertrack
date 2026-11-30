import PropTypes from 'prop-types';

// material-ui
import LinearProgress from '@mui/material/LinearProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// project imports
import EmptyState from 'components/shared/EmptyState';
import { formatINRShort } from 'utils/format';

const COLORS = ['primary', 'success', 'warning', 'info', 'error', 'secondary'];

// ==============================|| TENDER VALUE BY CATEGORY ||============================== //

export default function CategoryValueCard({ rows = [] }) {
  if (!rows.length) return <EmptyState compact title="No tenders yet" />;
  const max = Math.max(...rows.map((r) => r.value), 1);

  return (
    <Stack sx={{ p: 2.5, gap: 2.25 }}>
      {rows.map((r, i) => (
        <Stack key={r.category} sx={{ gap: 0.75 }}>
          <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
            <Typography variant="subtitle1">
              {r.category}{' '}
              <Typography component="span" variant="caption" sx={{ color: 'text.secondary' }}>
                · {r.count} tender{r.count === 1 ? '' : 's'}
              </Typography>
            </Typography>
            <Typography variant="subtitle1">{formatINRShort(r.value)}</Typography>
          </Stack>
          <LinearProgress
            variant="determinate"
            value={(r.value / max) * 100}
            color={COLORS[i % COLORS.length]}
            sx={{ height: 6, borderRadius: 3 }}
          />
        </Stack>
      ))}
    </Stack>
  );
}

CategoryValueCard.propTypes = { rows: PropTypes.array };
