"use client";

import { useId, useLayoutEffect, useRef } from "react";
import { Button } from "../Button/Button";
import { Heading } from "../Heading/Heading";
import { Toasts } from "../toast/toast";
import styles from "./Dialog.module.css";
import type { DialogProps } from "./Dialog.types";

export function Dialog({
  title,
  children,
  confirm,
  cancelLabel = "Cancel",
  danger = false,
  onConfirm,
  onCancel,
}: DialogProps) {
  const id = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const shouldBeOpen = useRef(false);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    shouldBeOpen.current = true;
    dialog?.showModal();
    const [cancelButton, confirmButton] = actionsRef.current?.querySelectorAll("button") ?? [];
    (danger ? cancelButton : confirmButton)?.focus();
    return () => {
      shouldBeOpen.current = false;
      // Removing the element isn't enough: only this gives focus back.
      dialog?.close();
    };
  }, [danger]);

  return (
    <dialog
      ref={dialogRef}
      aria-label={title}
      aria-describedby={children ? id : undefined}
      className={styles.dialog}
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
      onClose={({ currentTarget: dialog }) => {
        // Browsers close it on a second Esc, even if onCancel kept it. It stays open while rendered.
        if (!shouldBeOpen.current || dialog.open) return;
        dialog.showModal();
        onCancel();
      }}
    >
      <Heading>{title}</Heading>
      {children && (
        <p id={id} className={styles.text}>
          {children}
        </p>
      )}
      <div ref={actionsRef} className={styles.actions}>
        <Button variant="quiet" onPress={onCancel}>
          {cancelLabel}
        </Button>
        <Button variant={danger ? "danger" : "default"} onPress={onConfirm}>
          {confirm}
        </Button>
      </div>
      <Toasts />
    </dialog>
  );
}
