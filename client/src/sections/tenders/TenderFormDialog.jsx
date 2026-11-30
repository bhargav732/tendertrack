import PropTypes from 'prop-types';
import useSWR from 'swr';

// material-ui
import Alert from '@mui/material/Alert';
import Autocomplete from '@mui/material/Autocomplete';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormHelperText from '@mui/material/FormHelperText';
import Grid from '@mui/material/Grid';
import InputAdornment from '@mui/material/InputAdornment';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import OutlinedInput from '@mui/material/OutlinedInput';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

// third-party
import * as Yup from 'yup';
import { Formik } from 'formik';

// project imports
import UserAvatar from 'components/shared/UserAvatar';
import api, { errorMessage, fetcher } from 'api/client';
import { useSnackbar } from 'contexts/SnackbarContext';
import useAuth from 'hooks/useAuth';
import { TENDER_CATEGORIES } from 'utils/constants';
import { formatINRShort, toInputDate } from 'utils/format';

const schema = Yup.object({
  title: Yup.string().trim().min(3, 'Title is too short').max(150).required('Title is required'),
  referenceNo: Yup.string().trim().min(2).max(40).required('Reference number is required'),
  organization: Yup.string().trim().min(2).max(120).required('Organization is required'),
  category: Yup.string().oneOf(TENDER_CATEGORIES).required(),
  estimatedValue: Yup.number().typeError('Enter a number').min(0, 'Value cannot be negative').required('Enter the estimated value'),
  submissionDeadline: Yup.string().required('Submission deadline is required'),
  description: Yup.string().max(1000)
});

// ==============================|| CREATE / EDIT TENDER ||============================== //

export default function TenderFormDialog({ open, onClose, tender, onSaved }) {
  const toast = useSnackbar();
  const { user } = useAuth();
  const isEdit = Boolean(tender);
  const { data: users } = useSWR(open ? '/users/options' : null, fetcher);
  const options = (users?.items || []).filter((u) => u._id !== (tender?.createdBy?._id || user?._id));

  const initialValues = {
    title: tender?.title || '',
    referenceNo: tender?.referenceNo || '',
    organization: tender?.organization || '',
    category: tender?.category || 'IT',
    estimatedValue: tender?.estimatedValue ?? '',
    submissionDeadline: toInputDate(tender?.submissionDeadline),
    description: tender?.description || '',
    assignedTo: (tender?.assignedTo || []).map((u) => u._id || u)
  };

  const submit = async (values, { setStatus, setSubmitting }) => {
    try {
      const payload = { ...values, estimatedValue: Number(values.estimatedValue) };
      const res = isEdit ? await api.put(`/tenders/${tender._id}`, payload) : await api.post('/tenders', payload);
      toast.success(isEdit ? 'Tender updated' : 'Tender created - now add its documents');
      onSaved?.(res.data.tender);
      onClose();
    } catch (err) {
      setStatus({ error: errorMessage(err) });
      setSubmitting(false);
    }
  };

  const field = (name, label, props = {}, { values, errors, touched, handleChange, handleBlur }) => (
    <Stack sx={{ gap: 1 }}>
      <InputLabel htmlFor={`tender-${name}`}>{label}</InputLabel>
      <OutlinedInput
        id={`tender-${name}`}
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

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <Formik initialValues={initialValues} validationSchema={schema} onSubmit={submit} enableReinitialize>
        {(formik) => {
          const { values, handleChange, handleSubmit, isSubmitting, setFieldValue, status } = formik;
          return (
            <form noValidate onSubmit={handleSubmit}>
              <DialogTitle>{isEdit ? 'Edit Tender' : 'New Tender'}</DialogTitle>
              <DialogContent dividers>
                <Grid container spacing={2.5}>
                  {status?.error && (
                    <Grid size={12}>
                      <Alert severity="error">{status.error}</Alert>
                    </Grid>
                  )}
                  <Grid size={12}>
                    {field(
                      'title',
                      'Tender Title*',
                      { placeholder: 'e.g. Supply of Laptops for Municipal Schools', autoFocus: !isEdit },
                      formik
                    )}
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    {field('referenceNo', 'Reference No.*', { placeholder: 'e.g. PMC/IT/2026/114' }, formik)}
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    {field('organization', 'Issuing Organization*', { placeholder: 'e.g. Pune Municipal Corporation' }, formik)}
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <Stack sx={{ gap: 1 }}>
                      <InputLabel htmlFor="tender-category">Category</InputLabel>
                      <Select id="tender-category" name="category" value={values.category} onChange={handleChange}>
                        {TENDER_CATEGORIES.map((c) => (
                          <MenuItem key={c} value={c}>
                            {c}
                          </MenuItem>
                        ))}
                      </Select>
                    </Stack>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    {field(
                      'estimatedValue',
                      'Estimated Value*',
                      {
                        type: 'number',
                        placeholder: '0',
                        startAdornment: <InputAdornment position="start">₹</InputAdornment>,
                        inputProps: { min: 0, step: 1000 }
                      },
                      formik
                    )}
                    {Number(values.estimatedValue) > 0 && (
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                        = {formatINRShort(Number(values.estimatedValue))}
                      </Typography>
                    )}
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>{field('submissionDeadline', 'Submission Deadline*', { type: 'date' }, formik)}</Grid>
                  <Grid size={12}>
                    <Stack sx={{ gap: 1 }}>
                      <InputLabel htmlFor="tender-assigned">Assign Team Members</InputLabel>
                      <Autocomplete
                        id="tender-assigned"
                        multiple
                        options={options}
                        loading={!users}
                        value={options.filter((o) => values.assignedTo.includes(o._id))}
                        onChange={(_e, selected) =>
                          setFieldValue(
                            'assignedTo',
                            selected.map((s) => s._id)
                          )
                        }
                        getOptionLabel={(o) => o.name}
                        isOptionEqualToValue={(a, b) => a._id === b._id}
                        renderOption={({ key, ...props }, o) => (
                          <li key={key} {...props}>
                            <Stack direction="row" sx={{ gap: 1.25, alignItems: 'center' }}>
                              <UserAvatar name={o.name} size={28} />
                              <Stack>
                                <Typography variant="body1">{o.name}</Typography>
                                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                                  {o.department || o.email}
                                </Typography>
                              </Stack>
                            </Stack>
                          </li>
                        )}
                        renderValue={(selected, getItemProps) =>
                          selected.map((o, index) => {
                            const { key, ...itemProps } = getItemProps({ index });
                            return <Chip key={key} size="small" variant="light" color="primary" label={o.name} {...itemProps} />;
                          })
                        }
                        renderInput={(params) => <TextField {...params} placeholder={values.assignedTo.length ? '' : 'Search people…'} />}
                      />
                      <FormHelperText>Assigned people can see this tender and manage its documents.</FormHelperText>
                    </Stack>
                  </Grid>
                  <Grid size={12}>
                    {field(
                      'description',
                      'Notes / Description',
                      { multiline: true, minRows: 3, placeholder: 'Eligibility criteria, pre-bid meeting date, special instructions…' },
                      formik
                    )}
                  </Grid>
                </Grid>
              </DialogContent>
              <DialogActions sx={{ px: 3, py: 2 }}>
                <Button color="secondary" onClick={onClose} disabled={isSubmitting}>
                  Cancel
                </Button>
                <Button type="submit" variant="contained" disabled={isSubmitting}>
                  {isSubmitting ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Tender'}
                </Button>
              </DialogActions>
            </form>
          );
        }}
      </Formik>
    </Dialog>
  );
}

TenderFormDialog.propTypes = { open: PropTypes.bool, onClose: PropTypes.func, tender: PropTypes.object, onSaved: PropTypes.func };
