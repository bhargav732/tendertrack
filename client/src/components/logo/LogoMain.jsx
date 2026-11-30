// material-ui
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// project imports
import LogoIcon from './LogoIcon';

// ==============================|| LOGO (icon + wordmark) ||============================== //

export default function LogoMain() {
  return (
    <Stack direction="row" sx={{ alignItems: 'center', gap: 1.25 }}>
      <LogoIcon />
      <Typography variant="h4" component="span" sx={{ fontWeight: 700, letterSpacing: '-0.02em', color: 'text.primary' }}>
        Tender
        <Typography component="span" variant="h4" sx={{ fontWeight: 700, color: 'primary.main' }}>
          Track
        </Typography>
      </Typography>
    </Stack>
  );
}
