import PropTypes from 'prop-types';
import { useMemo, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import useSWR from 'swr';

// material-ui
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';

// project imports
import MainCard from 'components/MainCard';
import IconButton from 'components/@extended/IconButton';
import Dot from 'components/@extended/Dot';
import PageHeader from 'components/shared/PageHeader';
import StatusChip from 'components/shared/StatusChip';
import EmptyState from 'components/shared/EmptyState';
import { fetcher, toQuery } from 'api/client';
import { URGENCY_COLOR } from 'utils/constants';
import { daysLeftLabel, toInputDate } from 'utils/format';

// assets
import LeftOutlined from '@ant-design/icons/LeftOutlined';
import RightOutlined from '@ant-design/icons/RightOutlined';
import FlagFilled from '@ant-design/icons/FlagFilled';
import FileTextOutlined from '@ant-design/icons/FileTextOutlined';
import CalendarOutlined from '@ant-design/icons/CalendarOutlined';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const key = (d) => toInputDate(d); // "2026-11-04"

// 6 rows x 7 days, weeks starting on Monday
function monthGrid(month) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const offset = (first.getDay() + 6) % 7;
  const start = new Date(first.getFullYear(), first.getMonth(), 1 - offset);
  return Array.from({ length: 42 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
}

function EventPill({ event }) {
  const color = event.kind === 'tender' ? 'primary' : URGENCY_COLOR[event.urgency] || 'secondary';
  return (
    <Box
      sx={{
        px: 0.75,
        py: 0.25,
        borderRadius: 0.75,
        fontSize: '0.7rem',
        lineHeight: 1.5,
        bgcolor: `${color}.lighter`,
        color: `${color}.dark`,
        borderLeft: '3px solid',
        borderColor: `${color}.main`,
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        textDecoration: event.done ? 'line-through' : 'none',
        opacity: event.done ? 0.65 : 1
      }}
      title={event.title}
    >
      {event.kind === 'tender' && <FlagFilled style={{ marginRight: 4 }} />}
      {event.title}
    </Box>
  );
}

// ==============================|| DEADLINE CALENDAR ||============================== //

export default function DeadlineCalendar() {
  const today = new Date();
  const [month, setMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selected, setSelected] = useState(key(today));
  const compact = useMediaQuery((theme) => theme.breakpoints.down('md'));

  const days = useMemo(() => monthGrid(month), [month]);
  const range = { from: key(days[0]), to: key(days[41]), limit: 100 };

  const { data: docs } = useSWR(`/documents${toQuery({ ...range, sort: 'deadline' })}`, fetcher, { keepPreviousData: true });
  const { data: tenders } = useSWR(`/tenders${toQuery({ ...range, sort: 'submissionDeadline' })}`, fetcher, { keepPreviousData: true });

  // Group every deadline by day
  const byDay = useMemo(() => {
    const map = {};
    const add = (d, ev) => {
      const k = key(d);
      if (!map[k]) map[k] = [];
      map[k].push(ev);
    };
    (tenders?.items || []).forEach((t) =>
      add(t.submissionDeadline, {
        id: t._id,
        kind: 'tender',
        title: t.title,
        sub: t.referenceNo,
        status: t.status,
        urgency: t.urgency,
        daysLeft: t.daysLeft,
        link: `/tenders/${t._id}`,
        done: t.urgency === 'Done'
      })
    );
    (docs?.items || []).forEach((d) =>
      add(d.deadline, {
        id: d._id,
        kind: 'doc',
        title: d.name,
        sub: d.tender?.referenceNo,
        status: d.status,
        urgency: d.urgency,
        daysLeft: d.daysLeft,
        link: `/tenders/${d.tender?._id}`,
        done: d.status === 'Approved'
      })
    );
    return map;
  }, [docs, tenders]);

  const selectedEvents = byDay[selected] || [];
  const monthLabel = month.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  const shiftMonth = (n) => setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1));
  const goToday = () => {
    setMonth(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelected(key(today));
  };

  return (
    <>
      <PageHeader
        title="Deadline Calendar"
        subtitle="Tender submission dates and document deadlines, month by month."
        breadcrumbs={[{ label: 'Home', to: '/dashboard' }, { label: 'Calendar' }]}
      />

      <Grid container spacing={2.75}>
        <Grid size={{ xs: 12, lg: 8.5 }}>
          <MainCard content={false}>
            <Stack
              direction="row"
              sx={{ p: 2, alignItems: 'center', justifyContent: 'space-between', gap: 1, borderBottom: 1, borderColor: 'divider' }}
            >
              <Stack direction="row" sx={{ alignItems: 'center', gap: 0.5 }}>
                <IconButton color="secondary" onClick={() => shiftMonth(-1)} aria-label="previous month">
                  <LeftOutlined />
                </IconButton>
                <IconButton color="secondary" onClick={() => shiftMonth(1)} aria-label="next month">
                  <RightOutlined />
                </IconButton>
                <Typography variant="h5" sx={{ ml: 1 }}>
                  {monthLabel}
                </Typography>
              </Stack>
              <Stack direction="row" sx={{ alignItems: 'center', gap: 2 }}>
                <Stack direction="row" sx={{ gap: 1.5, display: { xs: 'none', sm: 'flex' } }}>
                  {[
                    ['primary', 'Tender'],
                    ['error', 'Overdue / ≤3 days'],
                    ['warning', '≤7 days']
                  ].map(([c, l]) => (
                    <Stack key={l} direction="row" sx={{ gap: 0.75, alignItems: 'center' }}>
                      <Dot color={c} size={7} />
                      <Typography variant="caption">{l}</Typography>
                    </Stack>
                  ))}
                </Stack>
                <Button size="small" variant="outlined" onClick={goToday}>
                  Today
                </Button>
              </Stack>
            </Stack>

            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))' }}>
              {WEEKDAYS.map((d) => (
                <Typography
                  key={d}
                  variant="caption"
                  sx={{ py: 1, textAlign: 'center', color: 'text.secondary', fontWeight: 600, borderBottom: 1, borderColor: 'divider' }}
                >
                  {compact ? d[0] : d}
                </Typography>
              ))}
              {days.map((d, i) => {
                const k = key(d);
                const events = byDay[k] || [];
                const inMonth = d.getMonth() === month.getMonth();
                const isToday = k === key(today);
                const isSelected = k === selected;
                const maxShown = compact ? 0 : 2;
                return (
                  <ButtonBase
                    key={k}
                    onClick={() => setSelected(k)}
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'stretch',
                      justifyContent: 'flex-start',
                      textAlign: 'left',
                      gap: 0.5,
                      p: 0.75,
                      minHeight: { xs: 56, md: 104 },
                      borderRight: (i + 1) % 7 ? 1 : 0,
                      borderBottom: i < 35 ? 1 : 0,
                      borderColor: 'divider',
                      bgcolor: isSelected ? 'primary.lighter' : inMonth ? 'background.paper' : 'grey.50',
                      '&:hover': { bgcolor: isSelected ? 'primary.lighter' : 'grey.100' }
                    }}
                  >
                    <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography
                        variant="caption"
                        sx={{
                          width: 24,
                          height: 24,
                          borderRadius: '50%',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: isToday ? 700 : 500,
                          color: isToday ? 'common.white' : inMonth ? 'text.primary' : 'text.disabled',
                          bgcolor: isToday ? 'primary.main' : 'transparent'
                        }}
                      >
                        {d.getDate()}
                      </Typography>
                      {compact && events.length > 0 && (
                        <Dot color={events.some((e) => e.kind === 'tender') ? 'primary' : URGENCY_COLOR[events[0].urgency]} size={7} />
                      )}
                    </Stack>
                    {events.slice(0, maxShown).map((ev) => (
                      <EventPill key={ev.kind + ev.id} event={ev} />
                    ))}
                    {!compact && events.length > maxShown && (
                      <Typography variant="caption" sx={{ color: 'text.secondary', pl: 0.5 }}>
                        +{events.length - maxShown} more
                      </Typography>
                    )}
                  </ButtonBase>
                );
              })}
            </Box>
          </MainCard>
        </Grid>

        {/* agenda for the selected day */}
        <Grid size={{ xs: 12, lg: 3.5 }}>
          <MainCard
            title={new Date(`${selected}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
            content={false}
          >
            {selectedEvents.length === 0 ? (
              <EmptyState compact icon={CalendarOutlined} title="No deadlines" message="Nothing is due on this day." />
            ) : (
              <Stack sx={{ p: 1 }}>
                {selectedEvents.map((ev) => (
                  <ButtonBase
                    key={ev.kind + ev.id}
                    component={RouterLink}
                    to={ev.link}
                    sx={{
                      display: 'flex',
                      justifyContent: 'flex-start',
                      textAlign: 'left',
                      gap: 1.5,
                      p: 1.5,
                      borderRadius: 1,
                      '&:hover': { bgcolor: 'grey.100' }
                    }}
                  >
                    <Box sx={{ color: ev.kind === 'tender' ? 'primary.main' : 'text.secondary', fontSize: '1.1rem', pt: 0.25 }}>
                      {ev.kind === 'tender' ? <FlagFilled /> : <FileTextOutlined />}
                    </Box>
                    <Stack sx={{ minWidth: 0, flex: 1, gap: 0.5 }}>
                      <Typography variant="subtitle1" sx={{ color: 'text.primary' }}>
                        {ev.kind === 'tender' ? `Tender submission: ${ev.title}` : ev.title}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        {ev.sub}
                      </Typography>
                      <Stack direction="row" sx={{ gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
                        <StatusChip status={ev.status} />
                        {!ev.done && (
                          <Typography variant="caption" sx={{ color: `${URGENCY_COLOR[ev.urgency]}.main`, fontWeight: 500 }}>
                            {daysLeftLabel(ev.daysLeft)}
                          </Typography>
                        )}
                      </Stack>
                    </Stack>
                  </ButtonBase>
                ))}
              </Stack>
            )}
          </MainCard>
        </Grid>
      </Grid>
    </>
  );
}

EventPill.propTypes = { event: PropTypes.object };
