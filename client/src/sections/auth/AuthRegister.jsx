import { useEffect, useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';

// material-ui
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import FormControl from '@mui/material/FormControl';
import FormHelperText from '@mui/material/FormHelperText';
import Grid from '@mui/material/Grid';
import Link from '@mui/material/Link';
import InputAdornment from '@mui/material/InputAdornment';
import InputLabel from '@mui/material/InputLabel';
import OutlinedInput from '@mui/material/OutlinedInput';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';

// third-party
import * as Yup from 'yup';
import { Formik } from 'formik';

// project imports
import IconButton from 'components/@extended/IconButton';
import AnimateButton from 'components/@extended/AnimateButton';
import useAuth from 'hooks/useAuth';
import { useSnackbar } from 'contexts/SnackbarContext';
import { errorMessage } from 'api/client';
import { APP_DEFAULT_PATH } from 'config';

import { strengthColor, strengthIndicator } from 'utils/password-strength';

// assets
import EyeOutlined from '@ant-design/icons/EyeOutlined';
import EyeInvisibleOutlined from '@ant-design/icons/EyeInvisibleOutlined';

// ============================|| JWT - REGISTER ||============================ //

export default function AuthRegister() {
  const { register } = useAuth();
  const toast = useSnackbar();
  const navigate = useNavigate();

  const [level, setLevel] = useState();
  const [showPassword, setShowPassword] = useState(false);
  const handleClickShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const handleMouseDownPassword = (event) => {
    event.preventDefault();
  };

  const changePassword = (value) => {
    const temp = strengthIndicator(value);
    setLevel(strengthColor(temp));
  };

  useEffect(() => {
    changePassword('');
  }, []);

  const submit = async (values, { setStatus, setSubmitting }) => {
    try {
      const user = await register({
        name: `${values.firstname.trim()} ${values.lastname.trim()}`.trim(),
        email: values.email,
        password: values.password,
        department: values.department
      });
      toast.success(
        user.role === 'admin' ? 'Welcome! As the first user, you are the administrator.' : `Welcome to TenderTrack, ${user.name}!`
      );
      navigate(APP_DEFAULT_PATH, { replace: true });
    } catch (err) {
      setStatus({ error: errorMessage(err) });
      setSubmitting(false);
    }
  };

  return (
    <Formik
      initialValues={{ firstname: '', lastname: '', email: '', department: '', password: '' }}
      validationSchema={Yup.object().shape({
        firstname: Yup.string().trim().max(30).required('First Name is required'),
        lastname: Yup.string().trim().max(30),
        email: Yup.string().email('Must be a valid email').max(255).required('Email is required'),
        department: Yup.string().max(60),
        password: Yup.string()
          .required('Password is required')
          .min(6, 'Password must be at least 6 characters')
          .max(72, 'Password is too long')
          .test('no-leading-trailing-whitespace', 'Password cannot start or end with spaces', (value) => value === value?.trim())
      })}
      onSubmit={submit}
    >
      {({ errors, handleBlur, handleChange, handleSubmit, isSubmitting, touched, values, status }) => (
        <form noValidate onSubmit={handleSubmit}>
          <Grid container spacing={3}>
            {status?.error && (
              <Grid size={12}>
                <Alert severity="error">{status.error}</Alert>
              </Grid>
            )}
            <Grid size={{ xs: 12, md: 6 }}>
              <Stack sx={{ gap: 1 }}>
                <InputLabel htmlFor="firstname-signup">First Name*</InputLabel>
                <OutlinedInput
                  id="firstname-signup"
                  value={values.firstname}
                  name="firstname"
                  autoComplete="given-name"
                  onBlur={handleBlur}
                  onChange={handleChange}
                  placeholder="Rahul"
                  fullWidth
                  error={Boolean(touched.firstname && errors.firstname)}
                />
              </Stack>
              {touched.firstname && errors.firstname && (
                <FormHelperText error id="helper-text-firstname-signup">
                  {errors.firstname}
                </FormHelperText>
              )}
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Stack sx={{ gap: 1 }}>
                <InputLabel htmlFor="lastname-signup">Last Name</InputLabel>
                <OutlinedInput
                  fullWidth
                  id="lastname-signup"
                  value={values.lastname}
                  name="lastname"
                  autoComplete="family-name"
                  onBlur={handleBlur}
                  onChange={handleChange}
                  placeholder="Verma"
                  error={Boolean(touched.lastname && errors.lastname)}
                />
              </Stack>
              {touched.lastname && errors.lastname && (
                <FormHelperText error id="helper-text-lastname-signup">
                  {errors.lastname}
                </FormHelperText>
              )}
            </Grid>
            <Grid size={12}>
              <Stack sx={{ gap: 1 }}>
                <InputLabel htmlFor="department-signup">Department</InputLabel>
                <OutlinedInput
                  fullWidth
                  id="department-signup"
                  value={values.department}
                  name="department"
                  onBlur={handleBlur}
                  onChange={handleChange}
                  placeholder="e.g. Technical, Finance, Legal"
                />
              </Stack>
            </Grid>
            <Grid size={12}>
              <Stack sx={{ gap: 1 }}>
                <InputLabel htmlFor="email-signup">Email Address*</InputLabel>
                <OutlinedInput
                  fullWidth
                  error={Boolean(touched.email && errors.email)}
                  id="email-signup"
                  type="email"
                  value={values.email}
                  name="email"
                  autoComplete="email"
                  onBlur={handleBlur}
                  onChange={handleChange}
                  placeholder="you@company.com"
                />
              </Stack>
              {touched.email && errors.email && (
                <FormHelperText error id="helper-text-email-signup">
                  {errors.email}
                </FormHelperText>
              )}
            </Grid>
            <Grid size={12}>
              <Stack sx={{ gap: 1 }}>
                <InputLabel htmlFor="password-signup">Password*</InputLabel>
                <OutlinedInput
                  fullWidth
                  error={Boolean(touched.password && errors.password)}
                  id="password-signup"
                  type={showPassword ? 'text' : 'password'}
                  value={values.password}
                  name="password"
                  autoComplete="new-password"
                  onBlur={handleBlur}
                  onChange={(e) => {
                    handleChange(e);
                    changePassword(e.target.value);
                  }}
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
                  placeholder="At least 6 characters"
                />
              </Stack>
              {touched.password && errors.password && (
                <FormHelperText error id="helper-text-password-signup">
                  {errors.password}
                </FormHelperText>
              )}
              <FormControl fullWidth sx={{ mt: 2 }}>
                <Grid container spacing={2} sx={{ alignItems: 'center' }}>
                  <Grid>
                    <Box sx={{ bgcolor: level?.color, width: 85, height: 8, borderRadius: '7px' }} />
                  </Grid>
                  <Grid>
                    <Typography variant="subtitle1" sx={{ fontSize: '0.75rem' }}>
                      {level?.label}
                    </Typography>
                  </Grid>
                </Grid>
              </FormControl>
            </Grid>
            <Grid size={12}>
              <Typography variant="body2">
                Already registered?&nbsp;
                <Link variant="subtitle2" component={RouterLink} to="/login">
                  Sign in instead
                </Link>
              </Typography>
            </Grid>
            <Grid size={12}>
              <AnimateButton>
                <Button fullWidth size="large" variant="contained" color="primary" type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Creating account…' : 'Create Account'}
                </Button>
              </AnimateButton>
            </Grid>
          </Grid>
        </form>
      )}
    </Formik>
  );
}
