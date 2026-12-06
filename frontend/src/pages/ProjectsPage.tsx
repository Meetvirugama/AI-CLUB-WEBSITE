import Projects from '@/components/club/Projects';
import Footer from '@/components/redesign/SiteFooter';

const ProjectsPage = () => {
  return (
    <div className="relative z-[1] min-h-screen pt-14">
      <Projects isHomepage={false} />
      <Footer short />
    </div>
  );
};

export default ProjectsPage;

