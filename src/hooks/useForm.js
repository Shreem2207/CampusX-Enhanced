// A small hook for controlled forms with validation.
// - values: what the user typed (stored in state)
// - errors: calculated from the values using the validate function
// - an error is only shown after the user touched that field
import { useState } from "react";

function useForm(initialValues, validate) {
  const [values, setValues] = useState(initialValues);
  const [touched, setTouched] = useState({});

  const errors = validate(values);
  const isValid = Object.keys(errors).length === 0;

  function handleChange(e) {
    const { name, value } = e.target;
    setValues({ ...values, [name]: value });
  }

  function handleBlur(e) {
    setTouched({ ...touched, [e.target.name]: true });
  }

  // for things which are not normal inputs (like star rating)
  function setValue(name, value) {
    setValues({ ...values, [name]: value });
    setTouched({ ...touched, [name]: true });
  }

  function errorOf(name) {
    return touched[name] ? errors[name] : "";
  }

  // use like: <form onSubmit={handleSubmit(saveData)}>
  function handleSubmit(onValid) {
    return function (e) {
      e.preventDefault();
      const allTouched = {};
      Object.keys(values).forEach((key) => {
        allTouched[key] = true;
      });
      setTouched(allTouched);
      if (isValid) onValid(values);
    };
  }

  function reset(newValues = initialValues) {
    setValues(newValues);
    setTouched({});
  }

  return { values, errors, isValid, handleChange, handleBlur, setValue, errorOf, handleSubmit, reset };
}

export default useForm;
