import PropTypes from 'prop-types';
import { Link as RouterLink, useNavigate } from 'react-router-dom';

// material-ui
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';

// project imports
import StatusChip from 'components/shared/StatusChip';
import DeadlineChip from 'components/shared/DeadlineChip';
import EmptyState from 'components/shared/EmptyState';

// assets
import SmileOutlined from '@ant-design/icons/SmileOutlined';

// ==============================|| UPCOMING DEADLINES TABLE ||============================== //

export default function UpcomingDeadlines({ rows = [] }) {
  const navigate = useNavigate();

  if (!rows.length) {
    return <EmptyState compact icon={SmileOutlined} title="No pending deadlines" message="Every open document is approved. Nice work!" />;
  }

  return (
    <TableContainer sx={{ width: '100%', overflowX: 'auto', '& td, & th': { whiteSpace: 'nowrap' } }}>
      <Table aria-label="upcoming deadlines">
        <TableHead>
          <TableRow>
            <TableCell>Document</TableCell>
            <TableCell>Tender</TableCell>
            <TableCell>Status</TableCell>
            <TableCell>Deadline</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((d) => (
            <TableRow
              hover
              key={d._id}
              onClick={() => navigate(`/tenders/${d.tender._id}`)}
              sx={{ cursor: 'pointer', '&:last-child td, &:last-child th': { border: 0 } }}
            >
              <TableCell>
                <Stack sx={{ maxWidth: 240 }}>
                  <Typography variant="subtitle1" noWrap title={d.name}>
                    {d.name}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    {d.type}
                  </Typography>
                </Stack>
              </TableCell>
              <TableCell>
                <Link
                  component={RouterLink}
                  to={`/tenders/${d.tender._id}`}
                  sx={{ color: 'secondary.main' }}
                  onClick={(e) => e.stopPropagation()}
                >
                  {d.tender.referenceNo}
                </Link>
              </TableCell>
              <TableCell>
                <StatusChip status={d.status} variant="dot" />
              </TableCell>
              <TableCell>
                <DeadlineChip deadline={d.deadline} daysLeft={d.daysLeft} urgency={d.urgency} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

UpcomingDeadlines.propTypes = { rows: PropTypes.array };
