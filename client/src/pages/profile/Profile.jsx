import PropTypes from 'prop-types';
// material-ui
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import FormHelperText from '@mui/material/FormHelperText';
import Grid from '@mui/material/Grid';
import InputLabel from '@mui/material/InputLabel';
import OutlinedInput from '@mui/material/OutlinedInput';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

// third-party
import * as Yup from 'yup';
import { Formik } from 'formik';

// project imports
import MainCard from 'components/MainCard';
import PageHeader from 'components/shared/PageHeader';
import UserAvatar from 'components/shared/UserAvatar';
import api, { errorMessage } from 'api/client';
import useAuth from 'hooks/useAuth';
import { useSnackbar } from 'contexts/SnackbarContext';
import { formatDate } from 'utils/format';

function Field({ name, label, formik, ...props }) {
  const { values, errors, touched, handleChange, handleBlur } = formik;
  return (
    <Stack sx={{ gap: 1 }}>
      <InputLabel htmlFor={`profile-${name}`}>{label}</InputLabel>
      <OutlinedInput
        id={`profile-${name}`}
        name={name}
        value={values[name]}
        onChange={handleChange}
        onBlur={handleBlur}
        error={Boolean(touched[name] && errors[name])}
        {...props}
      />
      {touched[name] && errors[name] && <FormHelperText error>{errors[name]}</FormHelperText>}
    </Stack>
  );
}

// ==============================|| MY PROFILE ||============================== //

export default function Profile() {
  const { user, setUser } = useAuth();
  const toast = useSnackbar();

  const saveDetails = async (values, { setStatus, setSubmitting }) => {
    try {
      const res = await api.patch('/auth/me', values);
      setUser(res.data.user);
      toast.success('Profile updated');
      setStatus(null);
    } catch (err) {
      setStatus({ error: errorMessage(err) });
    }
    setSubmitting(false);
  };

  const savePassword = async (values, { setStatus, setSubmitting, resetForm }) => {
    try {
      await api.patch('/auth/me', { currentPassword: values.currentPassword, newPassword: values.newPassword });
      toast.success('Password changed');
      resetForm();
    } catch (err) {
      setStatus({ error: errorMessage(err) });
      setSubmitting(false);
    }
  };

  return (
    <>
      <PageHeader title="My Profile" breadcrumbs={[{ label: 'Home', to: '/dashboard' }, { label: 'My Profile' }]} />

      <Grid container spacing={2.75}>
        <Grid size={{ xs: 12, md: 4 }}>
          <MainCard>
            <Stack sx={{ alignItems: 'center', gap: 1.5, textAlign: 'center' }}>
              <UserAvatar name={user.name} size={88} />
              <Stack sx={{ gap: 0.5 }}>
                <Typography variant="h5">{user.name}</Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  {user.email}
                </Typography>
              </Stack>
              <Chip
                size="small"
                variant="light"
                color={user.role === 'admin' ? 'primary' : 'secondary'}
                label={user.role === 'admin' ? 'Administrator' : 'Team member'}
              />
            </Stack>
            <Divider sx={{ my: 2.5 }} />
            <Stack sx={{ gap: 1.5 }}>
              <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  Department
                </Typography>
                <Typography variant="body2">{user.department || '—'}</Typography>
              </Stack>
              <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  Member since
                </Typography>
                <Typography variant="body2">{formatDate(user.createdAt)}</Typography>
              </Stack>
              <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  Permissions
                </Typography>
                <Typography variant="body2">{user.role === 'admin' ? 'Review & manage users' : 'Prepare & submit'}</Typography>
              </Stack>
            </Stack>
          </MainCard>
        </Grid>

        <Grid size={{ xs: 12, md: 8 }}>
          <Stack sx={{ gap: 2.75 }}>
            <MainCard title="Personal Information">
              <Formik
                initialValues={{ name: user.name, department: user.department || '' }}
                validationSchema={Yup.object({
                  name: Yup.string().trim().min(2, 'Name is too short').max(60).required('Name is required'),
                  department: Yup.string().max(60)
                })}
                onSubmit={saveDetails}
                enableReinitialize
              >
                {(formik) => (
                  <form noValidate onSubmit={formik.handleSubmit}>
                    <Grid container spacing={2.5}>
                      {formik.status?.error && (
                        <Grid size={12}>
                          <Alert severity="error">{formik.status.error}</Alert>
                        </Grid>
                      )}
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Field name="name" label="Full Name" formik={formik} />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Field name="department" label="Department" formik={formik} placeholder="e.g. Technical" />
                      </Grid>
                      <Grid size={12}>
                        <Stack sx={{ gap: 1 }}>
                          <InputLabel>Email Address</InputLabel>
                          <OutlinedInput value={user.email} disabled />
                          <FormHelperText>Email is used to log in and cannot be changed.</FormHelperText>
                        </Stack>
                      </Grid>
                      <Grid size={12}>
                        <Stack direction="row" sx={{ justifyContent: 'flex-end' }}>
                          <Button type="submit" variant="contained" disabled={formik.isSubmitting || !formik.dirty}>
                            Save Changes
                          </Button>
                        </Stack>
                      </Grid>
                    </Grid>
                  </form>
                )}
              </Formik>
            </MainCard>

            <MainCard title="Change Password">
              <Formik
                initialValues={{ currentPassword: '', newPassword: '', confirmPassword: '' }}
                validationSchema={Yup.object({
                  currentPassword: Yup.string().required('Enter your current password'),
                  newPassword: Yup.string().min(6, 'At least 6 characters').max(72).required('Enter a new password'),
                  confirmPassword: Yup.string()
                    .oneOf([Yup.ref('newPassword')], 'Passwords do not match')
                    .required('Confirm the new password')
                })}
                onSubmit={savePassword}
              >
                {(formik) => (
                  <form noValidate onSubmit={formik.handleSubmit}>
                    <Grid container spacing={2.5}>
                      {formik.status?.error && (
                        <Grid size={12}>
                          <Alert severity="error">{formik.status.error}</Alert>
                        </Grid>
                      )}
                      <Grid size={12}>
                        <Field
                          name="currentPassword"
                          label="Current Password"
                          type="password"
                          autoComplete="current-password"
                          formik={formik}
                        />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Field name="newPassword" label="New Password" type="password" autoComplete="new-password" formik={formik} />
                      </Grid>
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Field
                          name="confirmPassword"
                          label="Confirm New Password"
                          type="password"
                          autoComplete="new-password"
                          formik={formik}
                        />
                      </Grid>
                      <Grid size={12}>
                        <Stack direction="row" sx={{ justifyContent: 'flex-end' }}>
                          <Button type="submit" variant="contained" disabled={formik.isSubmitting}>
                            Update Password
                          </Button>
                        </Stack>
                      </Grid>
                    </Grid>
                  </form>
                )}
              </Formik>
            </MainCard>
          </Stack>
        </Grid>
      </Grid>
    </>
  );
}

Field.propTypes = { name: PropTypes.string, label: PropTypes.string, formik: PropTypes.object };
