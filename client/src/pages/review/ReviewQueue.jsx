import { useState } from 'react';
import useSWR from 'swr';

// material-ui
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';

// project imports
import MainCard from 'components/MainCard';
import PageHeader from 'components/shared/PageHeader';
import EmptyState from 'components/shared/EmptyState';
import StatCard from 'components/cards/StatCard';
import DocumentTable from 'sections/documents/DocumentTable';
import { fetcher } from 'api/client';

// assets
import InboxOutlined from '@ant-design/icons/InboxOutlined';
import EyeOutlined from '@ant-design/icons/EyeOutlined';
import CloseCircleOutlined from '@ant-design/icons/CloseCircleOutlined';
import CheckCircleOutlined from '@ant-design/icons/CheckCircleOutlined';

// ==============================|| REVIEW QUEUE (admin) ||============================== //

export default function ReviewQueue() {
  const [tab, setTab] = useState('Submitted');

  const { data, mutate } = useSWR(`/documents?status=${encodeURIComponent(tab)}&limit=50`, fetcher, { keepPreviousData: true });
  // No data yet (first load, or cache cleared on logout) = show the loading state
  const isLoading = !data;
  // Small count-only queries for the tab badges and cards
  const { data: waiting, mutate: m1 } = useSWR('/documents?status=Submitted&limit=1', fetcher);
  const { data: reviewing, mutate: m2 } = useSWR('/documents?status=Under%20Review&limit=1', fetcher);
  const { data: rejected, mutate: m3 } = useSWR('/documents?status=Rejected&limit=1', fetcher);
  const { data: stats, mutate: m4 } = useSWR('/dashboard/stats', fetcher);

  const refresh = () => {
    mutate();
    m1();
    m2();
    m3();
    m4();
  };

  const tabLabel = (label, count, color) => (
    <Stack direction="row" sx={{ gap: 1, alignItems: 'center' }}>
      {label}
      <Chip size="small" variant="light" color={color} label={count ?? '…'} sx={{ height: 20 }} />
    </Stack>
  );

  return (
    <>
      <PageHeader
        title="Review Queue"
        subtitle="Documents your team has submitted. Start a review, then approve or reject with a reason."
        breadcrumbs={[{ label: 'Home', to: '/dashboard' }, { label: 'Review Queue' }]}
      />

      <Grid container spacing={2.75} sx={{ mb: 2.75 }}>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard title="Waiting for Review" count={waiting?.total ?? '…'} icon={InboxOutlined} caption="Submitted, review not started" />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            color="info"
            title="Under Review"
            count={reviewing?.total ?? '…'}
            icon={EyeOutlined}
            caption="Review started, decision pending"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            color="error"
            title="Sent Back"
            count={rejected?.total ?? '…'}
            icon={CloseCircleOutlined}
            caption="Rejected, waiting for a fixed file"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
          <StatCard
            color="success"
            title="Approved"
            count={stats?.cards?.approvedDocs ?? '…'}
            icon={CheckCircleOutlined}
            caption="Approved documents in total"
          />
        </Grid>
      </Grid>

      <MainCard content={false}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tab} onChange={(_e, v) => setTab(v)} sx={{ px: 1 }} variant="scrollable" scrollButtons="auto">
            <Tab value="Submitted" label={tabLabel('Waiting', waiting?.total, 'primary')} />
            <Tab value="Under Review" label={tabLabel('Under review', reviewing?.total, 'info')} />
          </Tabs>
        </Box>
        <DocumentTable
          rows={data?.items || []}
          loading={isLoading}
          showTender
          onChanged={refresh}
          emptyState={
            <EmptyState
              compact
              icon={CheckCircleOutlined}
              title={tab === 'Submitted' ? 'Inbox zero!' : 'Nothing under review'}
              message={tab === 'Submitted' ? 'No documents are waiting for review.' : 'Start reviewing a document from the Waiting tab.'}
            />
          }
        />
      </MainCard>
    </>
  );
}
