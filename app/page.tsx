import BrowseClient from "@/components/BrowseClient";
import { getPublishedCourses } from "@/lib/courses";

export default function Home() {
  return <BrowseClient courses={getPublishedCourses()} />;
}
