import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import useSWR from 'swr';

// material-ui
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import OutlinedInput from '@mui/material/OutlinedInput';
import Pagination from '@mui/material/Pagination';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';

// project imports
import MainCard from 'components/MainCard';
import PageHeader from 'components/shared/PageHeader';
import EmptyState from 'components/shared/EmptyState';
import DocumentTable from 'sections/documents/DocumentTable';
import { fetcher, toQuery } from 'api/client';
import { DOCUMENT_TYPES } from 'utils/constants';

// assets
import SearchOutlined from '@ant-design/icons/SearchOutlined';
import FileSearchOutlined from '@ant-design/icons/FileSearchOutlined';

// Each tab is just a preset of filters
const TABS = [
  { value: 'all', label: 'All', query: {} },
  { value: 'week', label: 'Due this week', query: { due: 'week' } },
  { value: 'overdue', label: 'Overdue', query: { due: 'overdue' } },
  { value: 'pending', label: 'Pending', query: { status: 'Pending' } },
  { value: 'review', label: 'In review', query: { status: 'Submitted,Under Review' } },
  { value: 'rejected', label: 'Needs fix', query: { status: 'Rejected' } },
  { value: 'approved', label: 'Approved', query: { status: 'Approved' } }
];

// Works out which tab matches the current URL (dashboard cards link here with ?due= / ?status=)
function tabFromParams(params) {
  if (params.get('due') === 'week') return 'week';
  if (params.get('due') === 'overdue') return 'overdue';
  const status = params.get('status');
  return TABS.find((t) => t.query.status === status)?.value || 'all';
}

// ==============================|| ALL DOCUMENTS ||============================== //

export default function DocumentList() {
  const [params, setParams] = useSearchParams();
  const tab = tabFromParams(params);
  const type = params.get('type') || '';
  const tender = params.get('tender') || '';
  const search = params.get('search') || '';
  const page = Number(params.get('page')) || 1;

  const [searchInput, setSearchInput] = useState(search);
  useEffect(() => setSearchInput(search), [search]);

  const update = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!('page' in changes)) next.delete('page');
    setParams(next, { replace: true });
  };

  const selectTab = (value) => {
    const preset = TABS.find((t) => t.value === value).query;
    update({ due: preset.due || '', status: preset.status || '' });
  };

  useEffect(() => {
    const t = setTimeout(() => {
      if (searchInput.trim() !== search) update({ search: searchInput.trim() });
    }, 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  const preset = TABS.find((t) => t.value === tab).query;
  const { data, mutate } = useSWR(`/documents${toQuery({ ...preset, type, tender, search, page, limit: 10 })}`, fetcher, {
    keepPreviousData: true
  });
  // No data yet (first load, or cache cleared on logout) = show the loading state
  const isLoading = !data;
  const { data: tenders } = useSWR('/tenders/options', fetcher);

  return (
    <>
      <PageHeader
        title="Documents"
        subtitle="Every document across your tenders, sorted by the nearest deadline."
        breadcrumbs={[{ label: 'Home', to: '/dashboard' }, { label: 'Documents' }]}
      />

      <MainCard content={false}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tab} onChange={(_e, v) => selectTab(v)} variant="scrollable" scrollButtons="auto" sx={{ px: 1 }}>
            {TABS.map((t) => (
              <Tab key={t.value} value={t.value} label={t.label} />
            ))}
          </Tabs>
        </Box>

        <Stack direction={{ xs: 'column', md: 'row' }} sx={{ p: 2, gap: 1.5 }}>
          <OutlinedInput
            size="small"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search document name"
            startAdornment={
              <InputAdornment position="start">
                <SearchOutlined />
              </InputAdornment>
            }
            sx={{ flex: 1 }}
          />
          <Select size="small" value={type} onChange={(e) => update({ type: e.target.value })} displayEmpty sx={{ minWidth: 160 }}>
            <MenuItem value="">All types</MenuItem>
            {DOCUMENT_TYPES.map((t) => (
              <MenuItem key={t} value={t}>
                {t}
              </MenuItem>
            ))}
          </Select>
          <Select
            size="small"
            value={tenders ? tender : ''}
            onChange={(e) => update({ tender: e.target.value })}
            displayEmpty
            sx={{ minWidth: 220, maxWidth: { md: 300 } }}
            renderValue={(v) => (v ? tenders?.items.find((t) => t._id === v)?.referenceNo || 'Tender' : 'All tenders')}
          >
            <MenuItem value="">All tenders</MenuItem>
            {(tenders?.items || []).map((t) => (
              <MenuItem key={t._id} value={t._id}>
                <Stack sx={{ minWidth: 0 }}>
                  <Typography variant="body2" noWrap>
                    {t.title}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                    {t.referenceNo}
                  </Typography>
                </Stack>
              </MenuItem>
            ))}
          </Select>
        </Stack>

        <DocumentTable
          rows={data?.items || []}
          loading={isLoading}
          showTender
          onChanged={mutate}
          emptyState={
            <EmptyState
              compact
              icon={FileSearchOutlined}
              title="No documents found"
              message={tab === 'overdue' ? 'Nothing is overdue right now.' : 'Try another tab or clear the filters.'}
              action={
                (type || tender || search) && (
                  <Button onClick={() => update({ type: '', tender: '', search: '' })} color="secondary">
                    Clear filters
                  </Button>
                )
              }
            />
          }
        />

        {data && (
          <Stack direction="row" sx={{ p: 2, alignItems: 'center', justifyContent: 'space-between', borderTop: 1, borderColor: 'divider' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              {data.total} document{data.total === 1 ? '' : 's'}
            </Typography>
            {data.pages > 1 && (
              <Pagination
                count={data.pages}
                page={page}
                onChange={(_e, p) => update({ page: p > 1 ? String(p) : '' })}
                color="primary"
                shape="rounded"
                size="small"
              />
            )}
          </Stack>
        )}
      </MainCard>
    </>
  );
}
