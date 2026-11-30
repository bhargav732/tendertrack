import { Link } from 'react-router-dom';

// material-ui
import Button from '@mui/material/Button';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// project imports
import Logo from 'components/logo';
import { APP_DEFAULT_PATH } from 'config';

// ==============================|| 404 ||============================== //

export default function NotFound() {
  return (
    <Stack sx={{ minHeight: '100vh', alignItems: 'center', justifyContent: 'center', gap: 3, p: 3, textAlign: 'center' }}>
      <Logo to={APP_DEFAULT_PATH} />
      <Typography variant="h1" sx={{ fontSize: { xs: '4rem', sm: '6rem' }, color: 'primary.main', lineHeight: 1 }}>
        404
      </Typography>
      <Stack sx={{ gap: 1 }}>
        <Typography variant="h3">Page not found</Typography>
        <Typography sx={{ color: 'text.secondary' }}>The page you are looking for doesn&apos;t exist or has moved.</Typography>
      </Stack>
      <Button component={Link} to={APP_DEFAULT_PATH} variant="contained" size="large">
        Back to Dashboard
      </Button>
    </Stack>
  );
}
