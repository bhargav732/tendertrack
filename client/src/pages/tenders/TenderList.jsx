import { useEffect, useState } from 'react';
import { Link as RouterLink, useNavigate, useSearchParams } from 'react-router-dom';
import useSWR from 'swr';

// material-ui
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import InputAdornment from '@mui/material/InputAdornment';
import LinearProgress from '@mui/material/LinearProgress';
import Link from '@mui/material/Link';
import MenuItem from '@mui/material/MenuItem';
import OutlinedInput from '@mui/material/OutlinedInput';
import Pagination from '@mui/material/Pagination';
import Select from '@mui/material/Select';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';

// project imports
import MainCard from 'components/MainCard';
import PageHeader from 'components/shared/PageHeader';
import StatusChip from 'components/shared/StatusChip';
import DeadlineChip from 'components/shared/DeadlineChip';
import EmptyState from 'components/shared/EmptyState';
import TenderCard from 'sections/tenders/TenderCard';
import TenderFormDialog from 'sections/tenders/TenderFormDialog';
import { fetcher, toQuery } from 'api/client';
import { TENDER_CATEGORIES, TENDER_STATUSES } from 'utils/constants';
import { formatINRShort } from 'utils/format';
import { useLocalStorage } from 'hooks/useLocalStorage';

// assets
import PlusOutlined from '@ant-design/icons/PlusOutlined';
import SearchOutlined from '@ant-design/icons/SearchOutlined';
import AppstoreOutlined from '@ant-design/icons/AppstoreOutlined';
import UnorderedListOutlined from '@ant-design/icons/UnorderedListOutlined';
import ContainerOutlined from '@ant-design/icons/ContainerOutlined';
import WarningFilled from '@ant-design/icons/WarningFilled';

const SORTS = [
  { value: 'submissionDeadline', label: 'Deadline (soonest)' },
  { value: '-submissionDeadline', label: 'Deadline (latest)' },
  { value: '-createdAt', label: 'Newest first' },
  { value: '-estimatedValue', label: 'Value (high → low)' },
  { value: 'title', label: 'Title (A → Z)' }
];

// ==============================|| TENDER LIST ||============================== //

export default function TenderList() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { state: view, setState: setView } = useLocalStorage('tt-tender-view', 'grid');
  const [createOpen, setCreateOpen] = useState(false);

  // Filters live in the URL, so a filtered list can be bookmarked and the header search works
  const search = params.get('search') || '';
  const status = params.get('status') || '';
  const category = params.get('category') || '';
  const sort = params.get('sort') || 'submissionDeadline';
  const page = Number(params.get('page')) || 1;

  const [searchInput, setSearchInput] = useState(search);
  useEffect(() => setSearchInput(search), [search]);

  const setFilter = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setParams(next, { replace: true });
  };

  // Search after the user stops typing for 350 ms
  useEffect(() => {
    const t = setTimeout(() => {
      if (searchInput.trim() !== search) setFilter('search', searchInput.trim());
    }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  const limit = view === 'grid' ? 9 : 10;
  const { data, mutate } = useSWR(`/tenders${toQuery({ search, status, category, sort, page, limit })}`, fetcher, {
    keepPreviousData: true
  });
  // No data yet (first load, or cache cleared on logout) = show the loading state
  const isLoading = !data;
  const items = data?.items || [];
  const hasFilters = Boolean(search || status || category);

  return (
    <>
      <PageHeader
        title="Tenders"
        subtitle="Every bid your team is preparing, with document progress and deadlines."
        breadcrumbs={[{ label: 'Home', to: '/dashboard' }, { label: 'Tenders' }]}
        action={
          <Button variant="contained" startIcon={<PlusOutlined />} onClick={() => setCreateOpen(true)}>
            New Tender
          </Button>
        }
      />

      {/* filter bar */}
      <MainCard content={false} sx={{ mb: 3 }}>
        <Stack direction={{ xs: 'column', md: 'row' }} sx={{ p: 2, gap: 1.5, alignItems: { md: 'center' } }}>
          <OutlinedInput
            size="small"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search title, reference no. or organization"
            startAdornment={
              <InputAdornment position="start">
                <SearchOutlined />
              </InputAdornment>
            }
            sx={{ flex: 1, minWidth: { md: 260 } }}
          />
          <Stack direction="row" sx={{ gap: 1.5, flexWrap: 'wrap' }}>
            <Select size="small" value={status} onChange={(e) => setFilter('status', e.target.value)} displayEmpty sx={{ minWidth: 140 }}>
              <MenuItem value="">All statuses</MenuItem>
              {TENDER_STATUSES.map((s) => (
                <MenuItem key={s} value={s}>
                  {s}
                </MenuItem>
              ))}
            </Select>
            <Select
              size="small"
              value={category}
              onChange={(e) => setFilter('category', e.target.value)}
              displayEmpty
              sx={{ minWidth: 150 }}
            >
              <MenuItem value="">All categories</MenuItem>
              {TENDER_CATEGORIES.map((c) => (
                <MenuItem key={c} value={c}>
                  {c}
                </MenuItem>
              ))}
            </Select>
            <Select size="small" value={sort} onChange={(e) => setFilter('sort', e.target.value)} sx={{ minWidth: 170 }}>
              {SORTS.map((s) => (
                <MenuItem key={s.value} value={s.value}>
                  {s.label}
                </MenuItem>
              ))}
            </Select>
            <ToggleButtonGroup size="small" exclusive value={view} onChange={(_e, v) => v && setView(v)} aria-label="view mode">
              <ToggleButton value="grid" aria-label="grid view">
                <AppstoreOutlined />
              </ToggleButton>
              <ToggleButton value="table" aria-label="table view">
                <UnorderedListOutlined />
              </ToggleButton>
            </ToggleButtonGroup>
          </Stack>
        </Stack>
        {hasFilters && (
          <Stack direction="row" sx={{ px: 2, pb: 2, gap: 1, alignItems: 'center', flexWrap: 'wrap' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              {data ? `${data.total} result${data.total === 1 ? '' : 's'}` : 'Filtering…'}
            </Typography>
            {search && <Chip size="small" label={`"${search}"`} onDelete={() => setFilter('search', '')} />}
            {status && <Chip size="small" label={status} onDelete={() => setFilter('status', '')} />}
            {category && <Chip size="small" label={category} onDelete={() => setFilter('category', '')} />}
            <Button size="small" color="secondary" onClick={() => setParams({}, { replace: true })}>
              Clear all
            </Button>
          </Stack>
        )}
      </MainCard>

      {/* results */}
      {isLoading ? (
        <Grid container spacing={2.75}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Grid key={i} size={{ xs: 12, sm: 6, xl: 4 }}>
              <Skeleton variant="rounded" height={230} />
            </Grid>
          ))}
        </Grid>
      ) : items.length === 0 ? (
        <MainCard>
          <EmptyState
            icon={ContainerOutlined}
            title={hasFilters ? 'No tenders match these filters' : 'No tenders yet'}
            message={
              hasFilters ? 'Try a different search or clear the filters.' : 'Create your first tender, then add the documents it needs.'
            }
            action={
              hasFilters ? (
                <Button onClick={() => setParams({}, { replace: true })}>Clear filters</Button>
              ) : (
                <Button variant="contained" startIcon={<PlusOutlined />} onClick={() => setCreateOpen(true)}>
                  New Tender
                </Button>
              )
            }
          />
        </MainCard>
      ) : view === 'grid' ? (
        <Grid container spacing={2.75}>
          {items.map((t) => (
            <Grid key={t._id} size={{ xs: 12, sm: 6, xl: 4 }}>
              <TenderCard tender={t} />
            </Grid>
          ))}
        </Grid>
      ) : (
        <MainCard content={false}>
          <TableContainer sx={{ width: '100%', overflowX: 'auto', '& td, & th': { whiteSpace: 'nowrap' } }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Reference No.</TableCell>
                  <TableCell>Tender</TableCell>
                  <TableCell>Category</TableCell>
                  <TableCell align="right">Value</TableCell>
                  <TableCell>Deadline</TableCell>
                  <TableCell>Progress</TableCell>
                  <TableCell>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {items.map((t) => (
                  <TableRow
                    hover
                    key={t._id}
                    onClick={() => navigate(`/tenders/${t._id}`)}
                    sx={{ cursor: 'pointer', '&:last-child td': { border: 0 } }}
                  >
                    <TableCell>
                      <Link
                        component={RouterLink}
                        to={`/tenders/${t._id}`}
                        sx={{ color: 'secondary.main', fontFamily: 'monospace' }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        {t.referenceNo}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Stack sx={{ maxWidth: 320 }}>
                        <Stack direction="row" sx={{ gap: 0.75, alignItems: 'center' }}>
                          <Typography variant="subtitle1" noWrap title={t.title}>
                            {t.title}
                          </Typography>
                          {t.atRisk && <WarningFilled style={{ color: 'var(--mui-palette-error-main)' }} title="At risk" />}
                        </Stack>
                        <Typography variant="caption" sx={{ color: 'text.secondary' }} noWrap>
                          {t.organization}
                        </Typography>
                      </Stack>
                    </TableCell>
                    <TableCell>{t.category}</TableCell>
                    <TableCell align="right">{formatINRShort(t.estimatedValue)}</TableCell>
                    <TableCell>
                      <DeadlineChip deadline={t.submissionDeadline} daysLeft={t.daysLeft} urgency={t.urgency} />
                    </TableCell>
                    <TableCell sx={{ minWidth: 140 }}>
                      <Stack direction="row" sx={{ gap: 1, alignItems: 'center' }}>
                        <LinearProgress
                          variant="determinate"
                          value={t.progress}
                          color={t.progress === 100 ? 'success' : t.atRisk ? 'error' : 'primary'}
                          sx={{ flex: 1, height: 6, borderRadius: 3 }}
                        />
                        <Typography variant="caption">
                          {t.docs.approved}/{t.docs.total}
                        </Typography>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <StatusChip status={t.status} variant="dot" />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </MainCard>
      )}

      {data && data.pages > 1 && (
        <Stack sx={{ mt: 3, alignItems: 'center' }}>
          <Pagination
            count={data.pages}
            page={page}
            onChange={(_e, p) => setFilter('page', p > 1 ? String(p) : '')}
            color="primary"
            shape="rounded"
          />
        </Stack>
      )}

      <TenderFormDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onSaved={(t) => {
          mutate();
          navigate(`/tenders/${t._id}`);
        }}
      />
    </>
  );
}
