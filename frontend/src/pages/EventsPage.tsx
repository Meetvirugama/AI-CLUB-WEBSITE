import Events from '@/components/club/Events';
import Footer from '@/components/redesign/SiteFooter';
import { Link } from 'react-router-dom';
import { ArrowLeft, Trophy } from 'lucide-react';

const EventsPage = () => {
  return (
    <div className="relative z-[1] min-h-screen bg-background">
      <div className="page-container pt-28 -mb-12 sm:-mb-16 relative z-10 flex items-center justify-between flex-wrap gap-4">
        <Link 
          to="/" 
          className="rd-mono group inline-flex items-center gap-2 rounded-full border border-border px-3.5 py-1.5 text-[10px] text-muted-foreground transition-colors hover:border-foreground/40 hover:text-foreground"
        >
          <ArrowLeft size={11} className="group-hover:-translate-x-1 transition-transform duration-300" />
          <span>Back to Home</span>
        </Link>

        <Link 
          to="/winners" 
          className="rd-mono group inline-flex items-center gap-2 rounded-full border border-warning/30 bg-warning/10 px-4 py-1.5 text-[10px] text-warning transition-colors hover:bg-warning/15"
        >
          <Trophy size={12} className="group-hover:scale-110 transition-transform" />
          <span>Winners &amp; Championship Showcase →</span>
        </Link>
      </div>
      <Events isHomepage={false} />
      <Footer short />
    </div>
  );
};

export default EventsPage;
