import { forwardRef } from "react";

// One label + input + error message. Used by all the forms.
// "as" can be "input", "textarea" or "select".
// forwardRef lets a parent use a ref on the input (for example to focus it).
const FormField = forwardRef(function FormField(
  { label, name, error, as = "input", children, ...rest },
  ref
) {
  const Tag = as;

  return (
    <label className={"field" + (error ? " field-has-error" : "")}>
      <span className="field-label">{label}</span>
      <Tag name={name} ref={ref} {...rest}>
        {children}
      </Tag>
      {error && <small className="field-message">{error}</small>}
    </label>
  );
});

export default FormField;
