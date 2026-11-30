import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useSWR from 'swr';

// material-ui
import useMediaQuery from '@mui/material/useMediaQuery';
import Avatar from '@mui/material/Avatar';
import Badge from '@mui/material/Badge';
import ClickAwayListener from '@mui/material/ClickAwayListener';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import ListItemText from '@mui/material/ListItemText';
import Paper from '@mui/material/Paper';
import Popper from '@mui/material/Popper';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';

// project imports
import MainCard from 'components/MainCard';
import IconButton from 'components/@extended/IconButton';
import Transitions from 'components/@extended/Transitions';
import EmptyState from 'components/shared/EmptyState';
import api, { fetcher } from 'api/client';
import { timeAgo } from 'utils/format';

// assets
import BellOutlined from '@ant-design/icons/BellOutlined';
import CheckCircleOutlined from '@ant-design/icons/CheckCircleOutlined';
import ClockCircleOutlined from '@ant-design/icons/ClockCircleOutlined';
import FileDoneOutlined from '@ant-design/icons/FileDoneOutlined';
import InfoCircleOutlined from '@ant-design/icons/InfoCircleOutlined';

// sx styles
const avatarSX = {
  width: 36,
  height: 36,
  fontSize: '1rem'
};

const actionSX = {
  mt: '6px',
  ml: 1,
  top: 'auto',
  right: 'auto',
  alignSelf: 'flex-start',
  transform: 'none'
};

const KIND = {
  reminder: { icon: ClockCircleOutlined, color: 'warning' },
  status: { icon: FileDoneOutlined, color: 'primary' },
  info: { icon: InfoCircleOutlined, color: 'success' }
};

// ==============================|| HEADER CONTENT - NOTIFICATION ||============================== //

export default function Notification() {
  const downMD = useMediaQuery((theme) => theme.breakpoints.down('md'));
  const navigate = useNavigate();

  // Poll every 30 seconds so new reminders/approvals show up without a page refresh
  const { data, mutate } = useSWR('/notifications', fetcher, { refreshInterval: 30000 });
  const items = data?.items || [];
  const unread = data?.unread || 0;

  const anchorRef = useRef(null);
  const [open, setOpen] = useState(false);
  const handleToggle = () => {
    setOpen((prevOpen) => !prevOpen);
  };

  const handleClose = (event) => {
    if (anchorRef.current && anchorRef.current.contains(event.target)) {
      return;
    }
    setOpen(false);
  };

  const markAllRead = async () => {
    await api.patch('/notifications/read-all');
    mutate();
  };

  const openNotification = async (n) => {
    setOpen(false);
    if (!n.isRead) {
      await api.patch(`/notifications/${n._id}/read`).catch(() => {});
      mutate();
    }
    if (n.link) navigate(n.link);
  };

  return (
    <Box sx={{ flexShrink: 0, ml: 0.75 }}>
      <IconButton
        color="secondary"
        variant="light"
        sx={{ color: 'text.primary', bgcolor: open ? 'grey.100' : 'transparent' }}
        aria-label="open notifications"
        ref={anchorRef}
        aria-controls={open ? 'notification-grow' : undefined}
        aria-haspopup="true"
        onClick={handleToggle}
      >
        <Badge badgeContent={unread} color="primary" max={9}>
          <BellOutlined />
        </Badge>
      </IconButton>
      <Popper
        placement={downMD ? 'bottom' : 'bottom-end'}
        open={open}
        anchorEl={anchorRef.current}
        role={undefined}
        transition
        disablePortal
        popperOptions={{ modifiers: [{ name: 'offset', options: { offset: [downMD ? -5 : 0, 9] } }] }}
      >
        {({ TransitionProps }) => (
          <Transitions type="grow" position={downMD ? 'top' : 'top-right'} in={open} {...TransitionProps}>
            <Paper sx={(theme) => ({ boxShadow: theme.customShadows.z1, width: '100%', minWidth: 285, maxWidth: { xs: 285, md: 420 } })}>
              <ClickAwayListener onClickAway={handleClose}>
                <MainCard
                  title="Notifications"
                  elevation={0}
                  border={false}
                  content={false}
                  secondary={
                    unread > 0 && (
                      <Tooltip title="Mark all as read">
                        <IconButton color="success" size="small" onClick={markAllRead}>
                          <CheckCircleOutlined style={{ fontSize: '1.15rem' }} />
                        </IconButton>
                      </Tooltip>
                    )
                  }
                >
                  {items.length === 0 ? (
                    <EmptyState
                      compact
                      icon={BellOutlined}
                      title="You're all caught up"
                      message="Reminders and review updates will appear here."
                    />
                  ) : (
                    <List
                      component="nav"
                      sx={{
                        p: 0,
                        maxHeight: 420,
                        overflowY: 'auto',
                        '& .MuiListItemButton-root': {
                          py: 0.75,
                          px: 2,
                          '&.Mui-selected': { bgcolor: 'grey.50', color: 'text.primary' },
                          '& .MuiAvatar-root': avatarSX,
                          '& .MuiListItemSecondaryAction-root': { ...actionSX, position: 'relative' }
                        }
                      }}
                    >
                      {items.map((n) => {
                        const kind = KIND[n.kind] || KIND.info;
                        const Icon = kind.icon;
                        return (
                          <ListItem
                            key={n._id}
                            component={ListItemButton}
                            divider
                            selected={!n.isRead}
                            onClick={() => openNotification(n)}
                            secondaryAction={
                              <Typography variant="caption" noWrap>
                                {timeAgo(n.createdAt)}
                              </Typography>
                            }
                          >
                            <ListItemAvatar>
                              <Avatar sx={{ color: `${kind.color}.main`, bgcolor: `${kind.color}.lighter` }}>
                                <Icon />
                              </Avatar>
                            </ListItemAvatar>
                            <ListItemText
                              primary={<Typography variant="h6">{n.title}</Typography>}
                              secondary={
                                <Typography
                                  variant="body2"
                                  sx={{
                                    color: 'text.secondary',
                                    display: '-webkit-box',
                                    WebkitLineClamp: 2,
                                    WebkitBoxOrient: 'vertical',
                                    overflow: 'hidden'
                                  }}
                                >
                                  {n.message}
                                </Typography>
                              }
                            />
                          </ListItem>
                        );
                      })}
                    </List>
                  )}
                </MainCard>
              </ClickAwayListener>
            </Paper>
          </Transitions>
        )}
      </Popper>
    </Box>
  );
}
