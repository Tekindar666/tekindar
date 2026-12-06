import { notFound } from "next/navigation";
import UiPreviewClient from "./UiPreviewClient";

export default function UiPreview() {
  if (process.env.NODE_ENV === "production") notFound();

  return <UiPreviewClient />;
}
