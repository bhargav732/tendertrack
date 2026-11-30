import PropTypes from 'prop-types';
import { Link as RouterLink } from 'react-router-dom';

// material-ui
import Timeline from '@mui/lab/Timeline';
import TimelineConnector from '@mui/lab/TimelineConnector';
import TimelineContent from '@mui/lab/TimelineContent';
import TimelineDot from '@mui/lab/TimelineDot';
import TimelineItem, { timelineItemClasses } from '@mui/lab/TimelineItem';
import TimelineSeparator from '@mui/lab/TimelineSeparator';
import Link from '@mui/material/Link';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// project imports
import EmptyState from 'components/shared/EmptyState';
import { STATUS_COLOR } from 'utils/constants';
import { formatDateTime, timeAgo } from 'utils/format';

// assets
import PlusOutlined from '@ant-design/icons/PlusOutlined';
import EditOutlined from '@ant-design/icons/EditOutlined';
import SwapOutlined from '@ant-design/icons/SwapOutlined';
import UploadOutlined from '@ant-design/icons/UploadOutlined';
import DeleteOutlined from '@ant-design/icons/DeleteOutlined';
import HistoryOutlined from '@ant-design/icons/HistoryOutlined';

const ACTION = {
  CREATED: { icon: PlusOutlined, color: 'primary', verb: 'created' },
  UPDATED: { icon: EditOutlined, color: 'secondary', verb: 'updated' },
  STATUS_CHANGED: { icon: SwapOutlined, color: 'info', verb: 'moved' },
  FILE_UPLOADED: { icon: UploadOutlined, color: 'success', verb: 'uploaded a file to' },
  DELETED: { icon: DeleteOutlined, color: 'error', verb: 'deleted' }
};

// Turns one log entry into a readable sentence
function Sentence({ item, showTenderLink }) {
  const who = item.by?.name || 'Someone';
  const what = (
    <Typography component="span" variant="subtitle1">
      {item.label}
    </Typography>
  );
  const kind = item.entityType === 'Tender' ? 'tender' : 'document';

  let text;
  if (item.action === 'STATUS_CHANGED') {
    const color = STATUS_COLOR[item.to] || 'secondary';
    text = (
      <>
        {who} moved {kind} {what} to{' '}
        <Typography component="span" variant="subtitle1" sx={{ color: `${color}.main` }}>
          {item.to}
        </Typography>
      </>
    );
  } else {
    text = (
      <>
        {who} {ACTION[item.action]?.verb} {kind} {what}
      </>
    );
  }

  return (
    <Typography variant="body2" sx={{ color: 'text.primary' }}>
      {showTenderLink && item.tender && item.entityType === 'Document' ? (
        <Link component={RouterLink} to={`/tenders/${item.tender}`} underline="none" sx={{ color: 'inherit' }}>
          {text}
        </Link>
      ) : (
        text
      )}
    </Typography>
  );
}

// ==============================|| ACTIVITY TIMELINE ||============================== //

export default function ActivityTimeline({ items, loading, showTenderLink = false, dense = false }) {
  if (loading) {
    return (
      <Stack sx={{ gap: 2, p: 2.5 }}>
        {[0, 1, 2, 3].map((i) => (
          <Stack key={i} direction="row" sx={{ gap: 1.5 }}>
            <Skeleton variant="circular" width={28} height={28} />
            <Stack sx={{ flex: 1 }}>
              <Skeleton width="85%" />
              <Skeleton width="40%" />
            </Stack>
          </Stack>
        ))}
      </Stack>
    );
  }

  if (!items?.length)
    return (
      <EmptyState
        compact
        icon={HistoryOutlined}
        title="No activity yet"
        message="Changes to tenders and documents will be recorded here."
      />
    );

  return (
    <Timeline sx={{ m: 0, px: dense ? 2 : 2.5, py: 2, [`& .${timelineItemClasses.root}:before`]: { flex: 0, p: 0 } }}>
      {items.map((item, index) => {
        const meta = ACTION[item.action] || ACTION.UPDATED;
        const Icon = meta.icon;
        const color = item.action === 'STATUS_CHANGED' ? STATUS_COLOR[item.to] || meta.color : meta.color;
        return (
          <TimelineItem key={item._id} sx={{ minHeight: dense ? 56 : 64 }}>
            <TimelineSeparator>
              <TimelineDot
                sx={{ m: 0, p: 0.75, boxShadow: 'none', bgcolor: `${color}.lighter`, color: `${color}.main`, fontSize: '0.8rem' }}
              >
                <Icon />
              </TimelineDot>
              {index < items.length - 1 && <TimelineConnector sx={{ bgcolor: 'divider', width: '1px' }} />}
            </TimelineSeparator>
            <TimelineContent sx={{ pt: 0, pb: 2, pr: 0 }}>
              <Sentence item={item} showTenderLink={showTenderLink} />
              {item.note && (
                <Typography variant="caption" component="div" sx={{ color: 'text.secondary', fontStyle: 'italic', mt: 0.25 }}>
                  “{item.note}”
                </Typography>
              )}
              <Typography variant="caption" sx={{ color: 'text.secondary' }} title={formatDateTime(item.at)}>
                {timeAgo(item.at)}
              </Typography>
            </TimelineContent>
          </TimelineItem>
        );
      })}
    </Timeline>
  );
}

ActivityTimeline.propTypes = { items: PropTypes.array, loading: PropTypes.bool, showTenderLink: PropTypes.bool, dense: PropTypes.bool };
Sentence.propTypes = { item: PropTypes.object, showTenderLink: PropTypes.bool };
