import useSWRInfinite from 'swr/infinite';

// material-ui
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';

// project imports
import MainCard from 'components/MainCard';
import PageHeader from 'components/shared/PageHeader';
import ActivityTimeline from 'sections/activity/ActivityTimeline';
import { fetcher } from 'api/client';

const PAGE_SIZE = 20;

// ==============================|| ACTIVITY LOG (audit trail) ||============================== //

export default function ActivityPage() {
  const { data, size, setSize, isLoading, isValidating } = useSWRInfinite(
    (index) => `/activity?page=${index + 1}&limit=${PAGE_SIZE}`,
    fetcher
  );

  const items = data ? data.flatMap((p) => p.items) : [];
  const hasMore = data ? size < data[0].pages : false;

  return (
    <>
      <PageHeader
        title="Activity Log"
        subtitle="A permanent record of who changed what, and when, across the tenders you can access."
        breadcrumbs={[{ label: 'Home', to: '/dashboard' }, { label: 'Activity Log' }]}
      />
      <MainCard content={false} sx={{ maxWidth: 860 }}>
        <ActivityTimeline items={items} loading={isLoading} showTenderLink />
        {hasMore && (
          <Stack sx={{ alignItems: 'center', pb: 2.5 }}>
            <Button variant="outlined" color="secondary" onClick={() => setSize(size + 1)} disabled={isValidating}>
              {isValidating ? 'Loading…' : 'Load older activity'}
            </Button>
          </Stack>
        )}
      </MainCard>
    </>
  );
}
