import { useEffect, useState } from 'react';
import useSWR from 'swr';

// material-ui
import Chip from '@mui/material/Chip';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import OutlinedInput from '@mui/material/OutlinedInput';
import Pagination from '@mui/material/Pagination';
import Select from '@mui/material/Select';
import Skeleton from '@mui/material/Skeleton';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';

// project imports
import MainCard from 'components/MainCard';
import PageHeader from 'components/shared/PageHeader';
import UserAvatar from 'components/shared/UserAvatar';
import api, { errorMessage, fetcher, toQuery } from 'api/client';
import { useSnackbar } from 'contexts/SnackbarContext';
import useAuth from 'hooks/useAuth';
import { formatDate } from 'utils/format';

// assets
import SearchOutlined from '@ant-design/icons/SearchOutlined';

// ==============================|| USERS (admin) ||============================== //

export default function UserList() {
  const toast = useSnackbar();
  const { user: me } = useAuth();
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [searchInput]);

  const { data, mutate } = useSWR(`/users${toQuery({ search, page, limit: 10 })}`, fetcher, { keepPreviousData: true });
  // No data yet (first load, or cache cleared on logout) = show the loading state
  const isLoading = !data;

  const update = async (u, changes, message) => {
    try {
      await api.patch(`/users/${u._id}`, changes);
      toast.success(message);
      mutate();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <>
      <PageHeader
        title="Users"
        subtitle="Manage who can use TenderTrack and who can approve documents."
        breadcrumbs={[{ label: 'Home', to: '/dashboard' }, { label: 'Users' }]}
      />

      <MainCard content={false}>
        <Stack direction="row" sx={{ p: 2 }}>
          <OutlinedInput
            size="small"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search name, email or department"
            startAdornment={
              <InputAdornment position="start">
                <SearchOutlined />
              </InputAdornment>
            }
            sx={{ width: { xs: 1, sm: 340 } }}
          />
        </Stack>
        <TableContainer sx={{ width: '100%', overflowX: 'auto', '& td, & th': { whiteSpace: 'nowrap' } }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>User</TableCell>
                <TableCell>Department</TableCell>
                <TableCell align="center">Tenders</TableCell>
                <TableCell align="center">Documents</TableCell>
                <TableCell>Joined</TableCell>
                <TableCell>Role</TableCell>
                <TableCell align="center">Active</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {isLoading &&
                [0, 1, 2].map((i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 7 }).map((_, j) => (
                      <TableCell key={j}>
                        <Skeleton />
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              {(data?.items || []).map((u) => {
                const isMe = u._id === me._id;
                return (
                  <TableRow hover key={u._id} sx={{ opacity: u.isActive ? 1 : 0.55, '&:last-child td': { border: 0 } }}>
                    <TableCell>
                      <Stack direction="row" sx={{ gap: 1.5, alignItems: 'center' }}>
                        <UserAvatar name={u.name} size={36} />
                        <Stack>
                          <Stack direction="row" sx={{ gap: 1, alignItems: 'center' }}>
                            <Typography variant="subtitle1">{u.name}</Typography>
                            {isMe && <Chip size="small" label="You" variant="light" color="primary" sx={{ height: 18 }} />}
                          </Stack>
                          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                            {u.email}
                          </Typography>
                        </Stack>
                      </Stack>
                    </TableCell>
                    <TableCell>{u.department || '—'}</TableCell>
                    <TableCell align="center">{u.tenders}</TableCell>
                    <TableCell align="center">{u.documents}</TableCell>
                    <TableCell>{formatDate(u.createdAt)}</TableCell>
                    <TableCell>
                      <Tooltip title={isMe ? 'You cannot change your own role' : ''}>
                        <span>
                          <Select
                            size="small"
                            value={u.role}
                            disabled={isMe}
                            onChange={(e) =>
                              update(
                                u,
                                { role: e.target.value },
                                `${u.name} is now ${e.target.value === 'admin' ? 'an admin' : 'a team member'}`
                              )
                            }
                            sx={{ minWidth: 140 }}
                          >
                            <MenuItem value="user">Team member</MenuItem>
                            <MenuItem value="admin">Admin</MenuItem>
                          </Select>
                        </span>
                      </Tooltip>
                    </TableCell>
                    <TableCell align="center">
                      <Switch
                        checked={u.isActive}
                        disabled={isMe}
                        onChange={(e) =>
                          update(
                            u,
                            { isActive: e.target.checked },
                            e.target.checked ? `${u.name} can log in again` : `${u.name} has been deactivated`
                          )
                        }
                        slotProps={{ input: { 'aria-label': `active ${u.name}` } }}
                      />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
        {data && data.pages > 1 && (
          <Stack sx={{ p: 2, alignItems: 'flex-end', borderTop: 1, borderColor: 'divider' }}>
            <Pagination count={data.pages} page={page} onChange={(_e, p) => setPage(p)} color="primary" shape="rounded" size="small" />
          </Stack>
        )}
      </MainCard>
    </>
  );
}
