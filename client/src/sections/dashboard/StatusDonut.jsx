import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { PieChart } from '@mui/x-charts/PieChart';

// project imports
import Dot from 'components/@extended/Dot';
import { DOCUMENT_STATUSES, STATUS_COLOR } from 'utils/constants';

// ==============================|| DOCUMENT STATUS DONUT ||============================== //

export default function StatusDonut({ counts = {} }) {
  const theme = useTheme();
  const total = DOCUMENT_STATUSES.reduce((s, k) => s + (counts[k] || 0), 0);

  const data = DOCUMENT_STATUSES.map((status) => ({
    id: status,
    label: status,
    value: counts[status] || 0,
    color: theme.vars.palette[STATUS_COLOR[status]].main
  })).filter((d) => d.value > 0);

  return (
    <Stack sx={{ p: 2.5, gap: 2 }}>
      <Box sx={{ position: 'relative', height: 220 }}>
        <PieChart
          height={220}
          hideLegend
          series={[
            {
              data,
              innerRadius: 68,
              outerRadius: 100,
              paddingAngle: 2,
              cornerRadius: 4,
              highlightScope: { fade: 'global', highlight: 'item' },
              valueFormatter: (v) => `${v.value} document${v.value === 1 ? '' : 's'}`
            }
          ]}
          margin={{ top: 0, bottom: 0, left: 0, right: 0 }}
        />
        <Stack sx={{ position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
          <Typography variant="h3">{total}</Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            documents
          </Typography>
        </Stack>
      </Box>
      <Stack sx={{ gap: 1 }}>
        {DOCUMENT_STATUSES.map((status) => {
          const value = counts[status] || 0;
          return (
            <Stack key={status} direction="row" sx={{ alignItems: 'center', gap: 1.25 }}>
              <Dot color={STATUS_COLOR[status]} />
              <Typography variant="body2" sx={{ flex: 1 }}>
                {status}
              </Typography>
              <Typography variant="subtitle1">{value}</Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary', width: 36, textAlign: 'right' }}>
                {total ? Math.round((value / total) * 100) : 0}%
              </Typography>
            </Stack>
          );
        })}
      </Stack>
    </Stack>
  );
}

StatusDonut.propTypes = { counts: PropTypes.object };
