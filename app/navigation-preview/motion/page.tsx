import { notFound } from "next/navigation";
import MotionFrames from "./MotionFrames";
import "../../my-designs/preview/preview.css";
import "./motion.css";

export const metadata = { title: "Footer and navigation · Local preview", robots: { index: false } };

export default function MotionPreview() {
  if (process.env.NODE_ENV !== "development") notFound();
  return (
    <main className="picker-review motion-review">
      <h1>Footer <span>& navigation</span></h1>
      <p>Choose a link to see both views move from Refunds to the homepage.</p>
      <MotionFrames />
    </main>
  );
}
