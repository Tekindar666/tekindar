import { useId, type ReactNode } from "react";
import styles from "./Field.module.css";
import type { FieldProps } from "./Field.types";

type Control = {
  id: string;
  className: string;
  disabled: boolean;
  "aria-label": string | undefined;
  "aria-invalid": true | undefined;
  "aria-describedby": string | undefined;
};

type Props = FieldProps & {
  action?: ReactNode;
  children: (control: Control) => ReactNode;
};

/** Internal: the label, hint, error and input look that every form field shares. */
export function Field({
  label,
  hint,
  error,
  disabled = false,
  plain = false,
  action,
  style,
  children,
}: Props) {
  const id = useId();
  const messageId = `${id}-message`;
  return (
    <div className={styles.field} data-plain={plain} style={style}>
      {!plain && (
        <label htmlFor={id} className={styles.label}>
          {label}
        </label>
      )}
      <div className={styles.row}>
        {children({
          id,
          className: plain ? styles.control : `${styles.control} ${styles.line}`,
          disabled,
          "aria-label": plain ? label : undefined,
          "aria-invalid": error ? true : undefined,
          "aria-describedby": error || hint ? messageId : undefined,
        })}
        {action}
      </div>
      <div id={messageId} className={styles.message}>
        <div role="alert" className={styles.error}>
          {error}
        </div>
        {!error && hint}
      </div>
    </div>
  );
}
