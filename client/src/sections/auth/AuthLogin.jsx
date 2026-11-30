import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

// material-ui
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import FormHelperText from '@mui/material/FormHelperText';
import Grid from '@mui/material/Grid';
import InputAdornment from '@mui/material/InputAdornment';
import InputLabel from '@mui/material/InputLabel';
import OutlinedInput from '@mui/material/OutlinedInput';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// third-party
import * as Yup from 'yup';
import { Formik } from 'formik';

// project imports
import IconButton from 'components/@extended/IconButton';
import AnimateButton from 'components/@extended/AnimateButton';
import useAuth from 'hooks/useAuth';
import { errorMessage } from 'api/client';
import { APP_DEFAULT_PATH } from 'config';

// assets
import EyeOutlined from '@ant-design/icons/EyeOutlined';
import EyeInvisibleOutlined from '@ant-design/icons/EyeInvisibleOutlined';
import UserOutlined from '@ant-design/icons/UserOutlined';
import CrownOutlined from '@ant-design/icons/CrownOutlined';

// Demo accounts created by the seed script (handy during the project presentation)
const DEMO = {
  admin: { email: 'admin@tendertrack.com', password: 'admin123' },
  user: { email: 'rahul@tendertrack.com', password: 'user123' }
};

// ============================|| JWT - LOGIN ||============================ //

export default function AuthLogin() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);

  const handleClickShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const handleMouseDownPassword = (event) => {
    event.preventDefault();
  };

  const submit = async (values, { setStatus, setSubmitting }) => {
    try {
      await login(values.email, values.password);
      navigate(location.state?.from || APP_DEFAULT_PATH, { replace: true });
    } catch (err) {
      setStatus({ error: errorMessage(err) });
      setSubmitting(false);
    }
  };

  return (
    <Formik
      initialValues={{ email: '', password: '' }}
      validationSchema={Yup.object().shape({
        email: Yup.string().email('Must be a valid email').max(255).required('Email is required'),
        password: Yup.string().required('Password is required')
      })}
      onSubmit={submit}
    >
      {({ errors, handleBlur, handleChange, handleSubmit, isSubmitting, touched, values, status, setValues, submitForm }) => (
        <form noValidate onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            {status?.error && (
              <Grid size={12}>
                <Alert severity="error">{status.error}</Alert>
              </Grid>
            )}
            <Grid size={12}>
              <Stack sx={{ gap: 1 }}>
                <InputLabel htmlFor="email-login">Email Address</InputLabel>
                <OutlinedInput
                  id="email-login"
                  type="email"
                  value={values.email}
                  name="email"
                  autoComplete="email"
                  onBlur={handleBlur}
                  onChange={handleChange}
                  placeholder="Enter email address"
                  fullWidth
                  error={Boolean(touched.email && errors.email)}
                />
              </Stack>
              {touched.email && errors.email && (
                <FormHelperText error id="helper-text-email-login">
                  {errors.email}
                </FormHelperText>
              )}
            </Grid>
            <Grid size={12}>
              <Stack sx={{ gap: 1 }}>
                <InputLabel htmlFor="password-login">Password</InputLabel>
                <OutlinedInput
                  fullWidth
                  error={Boolean(touched.password && errors.password)}
                  id="password-login"
                  type={showPassword ? 'text' : 'password'}
                  value={values.password}
                  name="password"
                  autoComplete="current-password"
                  onBlur={handleBlur}
                  onChange={handleChange}
                  endAdornment={
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="toggle password visibility"
                        onClick={handleClickShowPassword}
                        onMouseDown={handleMouseDownPassword}
                        edge="end"
                        color="secondary"
                      >
                        {showPassword ? <EyeOutlined /> : <EyeInvisibleOutlined />}
                      </IconButton>
                    </InputAdornment>
                  }
                  placeholder="Enter password"
                />
              </Stack>
              {touched.password && errors.password && (
                <FormHelperText error id="helper-text-password-login">
                  {errors.password}
                </FormHelperText>
              )}
            </Grid>
            <Grid size={12}>
              <AnimateButton>
                <Button fullWidth size="large" variant="contained" color="primary" type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Signing in…' : 'Login'}
                </Button>
              </AnimateButton>
            </Grid>
            <Grid size={12}>
              <Divider>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  Demo accounts
                </Typography>
              </Divider>
            </Grid>
            <Grid size={12}>
              <Stack direction="row" sx={{ gap: 1.5 }}>
                {Object.entries(DEMO).map(([role, creds]) => (
                  <Button
                    key={role}
                    fullWidth
                    variant="outlined"
                    color="secondary"
                    startIcon={role === 'admin' ? <CrownOutlined /> : <UserOutlined />}
                    disabled={isSubmitting}
                    onClick={async () => {
                      await setValues(creds, false);
                      submitForm();
                    }}
                  >
                    {role === 'admin' ? 'Admin' : 'Team member'}
                  </Button>
                ))}
              </Stack>
            </Grid>
          </Grid>
        </form>
      )}
    </Formik>
  );
}
