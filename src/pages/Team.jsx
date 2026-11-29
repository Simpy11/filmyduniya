import { PageIntro } from "../components/Site.jsx";
import TeamGallery from "../components/TeamGallery.jsx";
import { team } from "../data/content.js";

export default function Team() {
  return (
    <>
      <PageIntro
        label="Team"
        title="People across film, production and post."
        description="Nine team profiles, with the six portraits currently published by Excel Media."
        image="/images/team/santosh-singh.jpg"
        alt="Portrait of Santosh Singh, Director of Photography and Chief Camera Operator"
      />
      <section className="team-page section-paper team-portrait-section">
        <div className="section-wrap">
          <TeamGallery people={team} />
        </div>
      </section>
    </>
  );
}
