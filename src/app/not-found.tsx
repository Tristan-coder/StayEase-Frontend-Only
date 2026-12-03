import { Empty } from "@/components/UI";
export default function NotFound() {
  return (
    <div className="wrap page">
      <Empty
        title="This page checked out early."
        message="The page you were looking for isn’t part of the StayEase demo."
        href="/"
        action="Return home"
      />
    </div>
  );
}
