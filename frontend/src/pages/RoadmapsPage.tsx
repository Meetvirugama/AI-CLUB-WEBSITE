import { useCallback, useEffect } from "react";
import { Navigate, useLocation, useNavigate, useParams } from "react-router-dom";
import TrackerPage from "@/learnpath/components/TrackerPage";
import { courseForSlug, trackPath } from "@/learnpath/routes";

/**
 * /roadmaps and /roadmaps/:slug: the LearnPath A2Z tracker (GenAI, ML, DL and time series),
 * curriculum by LearnPath A2Z (https://roadmap-one-gules.vercel.app). The URL names the open track.
 */
export default function RoadmapsPage() {
  const { slug } = useParams();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  // Older links: /genai-roadmap was the GenAI roadmap; /resources showed the roadmaps index.
  const legacyGenai = pathname.startsWith("/genai-roadmap");
  const course = courseForSlug(slug) ?? (legacyGenai ? "genai-core" : null);

  useEffect(() => {
    const prev = document.title;
    document.title = "Roadmaps — LearnPath A2Z | AI Club DA-IICT";
    return () => {
      document.title = prev;
    };
  }, []);

  const onCourseChange = useCallback((id: string) => navigate(trackPath(id), { replace: true }), [navigate]);

  // A roadmap this site no longer has (e.g. /roadmaps/rl): show the tracker instead of a dead page.
  if (slug && !course) return <Navigate to="/roadmaps" replace />;

  return <TrackerPage initialCourse={course ?? undefined} onCourseChange={onCourseChange} />;
}
