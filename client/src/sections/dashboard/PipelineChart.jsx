import PropTypes from 'prop-types';
import { useMemo, useState } from 'react';

// material-ui
import { useTheme } from '@mui/material/styles';
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import { axisClasses, barClasses, BarChart } from '@mui/x-charts';

// project imports
import MainCard from 'components/MainCard';
import { formatINRShort } from 'utils/format';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Always show 6 months (2 back, current, 3 ahead), filling gaps with 0
function buildMonths(rows) {
  const now = new Date();
  return Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 2 + i, 1);
    const row = rows.find((r) => r.year === d.getFullYear() && r.month === d.getMonth() + 1);
    return {
      label: `${MONTHS[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`,
      count: row?.count || 0,
      value: row?.value || 0,
      current: i === 2
    };
  });
}

// ==============================|| SUBMISSION PIPELINE (tenders by deadline month) ||============================== //

export default function PipelineChart({ rows = [] }) {
  const theme = useTheme();
  const [metric, setMetric] = useState('count');
  const months = useMemo(() => buildMonths(rows), [rows]);
  const thisMonth = months[2];

  return (
    <>
      <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
        <Typography variant="h5">Submission Pipeline</Typography>
        <Stack direction="row" sx={{ alignItems: 'center', gap: 0 }}>
          <Button
            size="small"
            onClick={() => setMetric('count')}
            color={metric === 'count' ? 'primary' : 'secondary'}
            variant={metric === 'count' ? 'outlined' : 'text'}
          >
            Tenders
          </Button>
          <Button
            size="small"
            onClick={() => setMetric('value')}
            color={metric === 'value' ? 'primary' : 'secondary'}
            variant={metric === 'value' ? 'outlined' : 'text'}
          >
            Value
          </Button>
        </Stack>
      </Stack>
      <MainCard content={false} sx={{ mt: 1.5 }}>
        <Box sx={{ pt: 2.5, pl: 2.5, pr: 2 }}>
          <Stack sx={{ gap: 0.5 }}>
            <Typography variant="h6" sx={{ color: 'text.secondary' }}>
              Due this month
            </Typography>
            <Typography variant="h3">
              {metric === 'count' ? `${thisMonth.count} tender${thisMonth.count === 1 ? '' : 's'}` : formatINRShort(thisMonth.value)}
            </Typography>
          </Stack>
        </Box>
        <BarChart
          hideLegend
          height={300}
          dataset={months}
          series={[
            {
              dataKey: metric,
              label: metric === 'count' ? 'Tenders' : 'Estimated value',
              valueFormatter: (v) => (metric === 'count' ? `${v} tender${v === 1 ? '' : 's'}` : formatINRShort(v))
            }
          ]}
          xAxis={[
            {
              dataKey: 'label',
              scaleType: 'band',
              tickSize: 7,
              disableLine: true,
              categoryGapRatio: 0.45,
              colorMap: {
                type: 'ordinal',
                values: months.map((m) => m.label),
                colors: months.map((m) => (m.current ? theme.vars.palette.primary.main : theme.vars.palette.primary[200]))
              }
            }
          ]}
          yAxis={[{ position: 'none' }]}
          slotProps={{ bar: { rx: 5, ry: 5 } }}
          axisHighlight={{ x: 'none' }}
          margin={{ left: 20, right: 20 }}
          sx={{
            [`& .${barClasses.element}:hover`]: { opacity: 0.7 },
            [`& .${axisClasses.root}.${axisClasses.directionX} .${axisClasses.tick}`]: { stroke: 'transparent' }
          }}
        />
      </MainCard>
    </>
  );
}

PipelineChart.propTypes = { rows: PropTypes.array };
