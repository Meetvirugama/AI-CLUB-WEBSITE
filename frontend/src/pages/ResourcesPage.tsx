import Resources from '@/components/club/Resources';
import Roadmap from '@/components/club/Roadmap';
import Footer from '@/components/redesign/SiteFooter';

const ResourcesPage = () => {
  return (
    <div className="relative z-[1] min-h-screen pt-20">
      <Roadmap isHomepage={false} />
      <Resources isHomepage={false} />
      <Footer short />
    </div>
  );
};

export default ResourcesPage;

