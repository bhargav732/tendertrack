import PropTypes from 'prop-types';

// material-ui
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormHelperText from '@mui/material/FormHelperText';
import Grid from '@mui/material/Grid';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import OutlinedInput from '@mui/material/OutlinedInput';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';

// third-party
import * as Yup from 'yup';
import { Formik } from 'formik';

// project imports
import FileDropzone, { validateFile } from 'components/shared/FileDropzone';
import api, { errorMessage } from 'api/client';
import { useSnackbar } from 'contexts/SnackbarContext';
import { DOCUMENT_TYPES } from 'utils/constants';
import { formatDate, toInputDate } from 'utils/format';

// ==============================|| ADD / EDIT DOCUMENT ||============================== //

export default function DocumentFormDialog({ open, onClose, tender, doc, onSaved }) {
  const toast = useSnackbar();
  const isEdit = Boolean(doc);
  const maxDate = toInputDate(tender?.submissionDeadline);

  const initialValues = {
    name: doc?.name || '',
    type: doc?.type || 'Certificate',
    deadline: toInputDate(doc?.deadline) || '',
    file: null
  };

  const schema = Yup.object({
    name: Yup.string().trim().min(2, 'Name is too short').max(120).required('Document name is required'),
    type: Yup.string().oneOf(DOCUMENT_TYPES).required(),
    deadline: Yup.string()
      .required('Deadline is required')
      .test(
        'before-tender',
        `Must be on or before the tender deadline (${formatDate(tender?.submissionDeadline)})`,
        (v) => !v || !maxDate || v <= maxDate
      ),
    file: Yup.mixed()
      .nullable()
      .test('file', (value, ctx) => {
        const err = validateFile(value);
        return err ? ctx.createError({ message: err }) : true;
      })
  });

  const submit = async (values, { setStatus, setSubmitting }) => {
    try {
      if (isEdit) {
        await api.put(`/documents/${doc._id}`, { name: values.name, type: values.type, deadline: values.deadline });
        toast.success('Document updated');
      } else {
        const form = new FormData();
        form.append('name', values.name);
        form.append('type', values.type);
        form.append('deadline', values.deadline);
        if (values.file) form.append('file', values.file);
        await api.post(`/tenders/${tender._id}/documents`, form);
        toast.success(values.file ? 'Document added with file' : 'Document added - upload the file when ready');
      }
      onSaved?.();
      onClose();
    } catch (err) {
      setStatus({ error: errorMessage(err) });
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <Formik initialValues={initialValues} validationSchema={schema} onSubmit={submit} enableReinitialize>
        {({ values, errors, touched, handleChange, handleBlur, handleSubmit, isSubmitting, setFieldValue, setFieldTouched, status }) => (
          <form noValidate onSubmit={handleSubmit}>
            <DialogTitle>{isEdit ? 'Edit Document' : 'Add Document'}</DialogTitle>
            <DialogContent dividers>
              <Grid container spacing={2.5}>
                {status?.error && (
                  <Grid size={12}>
                    <Alert severity="error">{status.error}</Alert>
                  </Grid>
                )}
                <Grid size={12}>
                  <Stack sx={{ gap: 1 }}>
                    <InputLabel htmlFor="doc-name">Document Name*</InputLabel>
                    <OutlinedInput
                      id="doc-name"
                      name="name"
                      value={values.name}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      placeholder="e.g. GST Registration Certificate"
                      error={Boolean(touched.name && errors.name)}
                      autoFocus
                    />
                    {touched.name && errors.name && <FormHelperText error>{errors.name}</FormHelperText>}
                  </Stack>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Stack sx={{ gap: 1 }}>
                    <InputLabel htmlFor="doc-type">Type</InputLabel>
                    <Select id="doc-type" name="type" value={values.type} onChange={handleChange}>
                      {DOCUMENT_TYPES.map((t) => (
                        <MenuItem key={t} value={t}>
                          {t}
                        </MenuItem>
                      ))}
                    </Select>
                  </Stack>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Stack sx={{ gap: 1 }}>
                    <InputLabel htmlFor="doc-deadline">Deadline*</InputLabel>
                    <OutlinedInput
                      id="doc-deadline"
                      type="date"
                      name="deadline"
                      value={values.deadline}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      inputProps={{ max: maxDate || undefined }}
                      error={Boolean(touched.deadline && errors.deadline)}
                    />
                    {touched.deadline && errors.deadline && <FormHelperText error>{errors.deadline}</FormHelperText>}
                  </Stack>
                </Grid>
                {!isEdit && (
                  <Grid size={12}>
                    <Stack sx={{ gap: 1 }}>
                      <InputLabel>File (optional - you can upload it later)</InputLabel>
                      <FileDropzone
                        file={values.file}
                        error={errors.file}
                        onChange={(f) => {
                          setFieldValue('file', f);
                          setFieldTouched('file', true, false);
                        }}
                      />
                    </Stack>
                  </Grid>
                )}
              </Grid>
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 2 }}>
              <Button color="secondary" onClick={onClose} disabled={isSubmitting}>
                Cancel
              </Button>
              <Button type="submit" variant="contained" disabled={isSubmitting}>
                {isSubmitting ? 'Saving…' : isEdit ? 'Save Changes' : 'Add Document'}
              </Button>
            </DialogActions>
          </form>
        )}
      </Formik>
    </Dialog>
  );
}

DocumentFormDialog.propTypes = {
  open: PropTypes.bool,
  onClose: PropTypes.func,
  tender: PropTypes.object,
  doc: PropTypes.object,
  onSaved: PropTypes.func
};
