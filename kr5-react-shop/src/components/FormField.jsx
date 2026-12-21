export default function FormField({ id, label, error, hint, children }) {
  return <div className="form-field"><label htmlFor={id}>{label}</label>{children}{hint && <small className="field-hint">{hint}</small>}{error && <small className="field-error" role="alert">{error}</small>}</div>;
}
