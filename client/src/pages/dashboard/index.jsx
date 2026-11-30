import PropTypes from 'prop-types';
import { Link as RouterLink } from 'react-router-dom';
import useSWR from 'swr';

// material-ui
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import { Gauge, gaugeClasses } from '@mui/x-charts/Gauge';

// project imports
import MainCard from 'components/MainCard';
import StatCard from 'components/cards/StatCard';
import PipelineChart from 'sections/dashboard/PipelineChart';
import StatusDonut from 'sections/dashboard/StatusDonut';
import UpcomingDeadlines from 'sections/dashboard/UpcomingDeadlines';
import CategoryValueCard from 'sections/dashboard/CategoryValueCard';
import ActivityTimeline from 'sections/activity/ActivityTimeline';
import useAuth from 'hooks/useAuth';
import { fetcher } from 'api/client';
import { formatINRShort } from 'utils/format';

// assets
import ContainerOutlined from '@ant-design/icons/ContainerOutlined';
import FieldTimeOutlined from '@ant-design/icons/FieldTimeOutlined';
import ExclamationCircleOutlined from '@ant-design/icons/ExclamationCircleOutlined';
import SafetyCertificateOutlined from '@ant-design/icons/SafetyCertificateOutlined';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function SectionTitle({ title, to, linkText = 'View all' }) {
  return (
    <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', minHeight: 30 }}>
      <Typography variant="h5">{title}</Typography>
      {to && (
        <Button size="small" component={RouterLink} to={to}>
          {linkText}
        </Button>
      )}
    </Stack>
  );
}

// ==============================|| DASHBOARD ||============================== //

export default function Dashboard() {
  const { user } = useAuth();
  const { data } = useSWR('/dashboard/stats', fetcher, { refreshInterval: 60000 });
  // No data yet (first load, or cache cleared on logout) = show the loading state
  const isLoading = !data;
  const c = data?.cards || {};
  const approvedPct = c.totalDocs ? Math.round((c.approvedDocs / c.totalDocs) * 100) : 0;

  return (
    <Grid container rowSpacing={4.5} columnSpacing={2.75}>
      {/* row 1 */}
      <Grid sx={{ mb: -2.25 }} size={12}>
        <Typography variant="h5">
          {greeting()}, {user?.name?.split(' ')[0]}
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
          Here is where your tenders and documents stand today.
        </Typography>
      </Grid>
      <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
        <StatCard
          loading={isLoading}
          title="Active Tenders"
          count={c.activeTenders}
          icon={ContainerOutlined}
          chip={c.submittedTenders ? `${c.submittedTenders} submitted` : undefined}
          caption={
            <>
              Pipeline value{' '}
              <Typography component="span" variant="caption" sx={{ color: 'primary.main' }}>
                {formatINRShort(c.pipelineValue)}
              </Typography>
            </>
          }
          to="/tenders?status=In Progress"
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
        <StatCard
          loading={isLoading}
          color="warning"
          title="Due This Week"
          count={c.dueThisWeek}
          icon={FieldTimeOutlined}
          caption="Documents due in the next 7 days"
          to="/documents?due=week"
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
        <StatCard
          loading={isLoading}
          color="error"
          title="Overdue Documents"
          count={c.overdue}
          icon={ExclamationCircleOutlined}
          chip={c.overdue ? 'Action needed' : undefined}
          caption={c.overdue ? 'Past deadline and not yet approved' : 'Nothing overdue. Great job!'}
          to="/documents?due=overdue"
        />
      </Grid>
      <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
        <StatCard
          loading={isLoading}
          color="success"
          title="Approved Documents"
          count={c.approvedDocs}
          icon={SafetyCertificateOutlined}
          chip={`${approvedPct}%`}
          caption={
            <>
              Out of{' '}
              <Typography component="span" variant="caption" sx={{ color: 'success.main' }}>
                {c.totalDocs}
              </Typography>{' '}
              documents in total
            </>
          }
          to="/documents?status=Approved"
        />
      </Grid>

      {/* row 2 */}
      <Grid size={{ xs: 12, md: 7, lg: 8 }}>
        {isLoading ? <Skeleton variant="rounded" height={420} /> : <PipelineChart rows={data.tendersByMonth} />}
      </Grid>
      <Grid size={{ xs: 12, md: 5, lg: 4 }}>
        <SectionTitle title="Document Status" to="/documents" />
        <MainCard sx={{ mt: 1.5 }} content={false}>
          {isLoading ? <Skeleton variant="rounded" height={380} /> : <StatusDonut counts={data.documentsByStatus} />}
        </MainCard>
      </Grid>

      {/* row 3 */}
      <Grid size={{ xs: 12, md: 7, lg: 8 }}>
        <SectionTitle title="Upcoming Deadlines" to="/calendar" linkText="Open calendar" />
        <MainCard sx={{ mt: 1.5 }} content={false}>
          {isLoading ? <Skeleton variant="rounded" height={320} /> : <UpcomingDeadlines rows={data.upcoming} />}
        </MainCard>
      </Grid>
      <Grid size={{ xs: 12, md: 5, lg: 4 }}>
        <SectionTitle title="Recent Activity" to="/activity" />
        <MainCard sx={{ mt: 1.5 }} content={false}>
          <ActivityTimeline items={data?.recentActivity?.slice(0, 6)} loading={isLoading} showTenderLink dense />
        </MainCard>
      </Grid>

      {/* row 4 */}
      <Grid size={{ xs: 12, md: 7, lg: 8 }}>
        <SectionTitle title="Tender Value by Category" />
        <MainCard sx={{ mt: 1.5 }} content={false}>
          {isLoading ? <Skeleton variant="rounded" height={240} /> : <CategoryValueCard rows={data.tendersByCategory} />}
        </MainCard>
      </Grid>
      <Grid size={{ xs: 12, md: 5, lg: 4 }}>
        <SectionTitle title="Win Rate" />
        <MainCard sx={{ mt: 1.5 }}>
          {isLoading ? (
            <Skeleton variant="rounded" height={200} />
          ) : (
            <Stack sx={{ alignItems: 'center' }}>
              <Box sx={{ width: 1, maxWidth: 260 }}>
                <Gauge
                  height={170}
                  value={c.winRate ?? 0}
                  startAngle={-110}
                  endAngle={110}
                  innerRadius="78%"
                  cornerRadius="50%"
                  text={c.winRate === null ? '—' : `${c.winRate}%`}
                  sx={(theme) => ({
                    [`& .${gaugeClasses.valueText}`]: { fontSize: 30, fontWeight: 600 },
                    [`& .${gaugeClasses.valueArc}`]: { fill: theme.vars.palette.success.main },
                    [`& .${gaugeClasses.referenceArc}`]: { fill: theme.vars.palette.grey[200] }
                  })}
                />
              </Box>
              <Typography variant="body2" sx={{ color: 'text.secondary', textAlign: 'center' }}>
                {c.winRate === null ? (
                  'No tender results recorded yet'
                ) : (
                  <>
                    Of tenders with a result ·{' '}
                    <Typography component="span" variant="subtitle1" sx={{ color: 'success.main' }}>
                      {formatINRShort(c.wonValue)}
                    </Typography>{' '}
                    won
                  </>
                )}
              </Typography>
            </Stack>
          )}
        </MainCard>
      </Grid>
    </Grid>
  );
}

SectionTitle.propTypes = { title: PropTypes.string, to: PropTypes.string, linkText: PropTypes.string };
