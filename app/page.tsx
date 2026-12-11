import BrowseClient from "@/components/BrowseClient";
import { getPublishedCourses } from "@/lib/courses";

export default async function Home() {
  return <BrowseClient courses={await getPublishedCourses()} />;
}
