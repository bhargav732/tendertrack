import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';

// material-ui
import MuiBreadcrumbs from '@mui/material/Breadcrumbs';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// ==============================|| PAGE HEADER (breadcrumbs + title + actions) ||============================== //

export default function PageHeader({ title, subtitle, breadcrumbs = [], action }) {
  return (
    <Stack
      direction={{ xs: 'column', sm: 'row' }}
      sx={{ gap: 2, mb: 3, justifyContent: 'space-between', alignItems: { xs: 'flex-start', sm: 'flex-end' } }}
    >
      <Stack sx={{ gap: 0.75, minWidth: 0 }}>
        {breadcrumbs.length > 0 && (
          <MuiBreadcrumbs aria-label="breadcrumb" sx={{ '& .MuiBreadcrumbs-separator': { mx: 0.75 } }}>
            {breadcrumbs.map((b) =>
              b.to ? (
                <Typography
                  key={b.label}
                  component={Link}
                  to={b.to}
                  variant="body2"
                  sx={{ color: 'text.secondary', textDecoration: 'none', '&:hover': { color: 'primary.main' } }}
                >
                  {b.label}
                </Typography>
              ) : (
                <Typography key={b.label} variant="body2" sx={{ color: 'text.primary' }}>
                  {b.label}
                </Typography>
              )
            )}
          </MuiBreadcrumbs>
        )}
        <Typography variant="h4" sx={{ wordBreak: 'break-word' }}>
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {subtitle}
          </Typography>
        )}
      </Stack>
      {action && (
        <Stack direction="row" sx={{ gap: 1, flexShrink: 0, flexWrap: 'wrap' }}>
          {action}
        </Stack>
      )}
    </Stack>
  );
}

PageHeader.propTypes = {
  title: PropTypes.node,
  subtitle: PropTypes.node,
  breadcrumbs: PropTypes.arrayOf(PropTypes.shape({ label: PropTypes.string, to: PropTypes.string })),
  action: PropTypes.node
};
