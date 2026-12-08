import { useState } from "react";
import { useAdmin } from "./AdminContext.jsx";

// State for a single text-input form that queues one pending admin op.
// `buildOp(trimmedValue)` returns the op object. Options:
//   initial   starting value (e.g. the current name for a rename)
//   keep      keep the value after a successful submit (default: clear)
//   onDone    called after the op is queued
export function useAddForm(buildOp, requiredMessage, { initial = "", keep = false, onDone } = {}) {
  const { queue } = useAdmin();
  const [value, setValue] = useState(initial);
  const [error, setError] = useState("");

  const onChange = (e) => {
    setValue(e.target.value);
    setError("");
  };

  const onSubmit = (e) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) {
      setError(requiredMessage);
      return;
    }
    try {
      queue(buildOp(trimmed));
      if (!keep) setValue("");
      setError("");
      onDone?.(trimmed);
    } catch (err) {
      setError(err.message);
    }
  };

  return { value, setValue, onChange, onSubmit, error, setError };
}
