import Layout from '../components/Layout';

export default function Support() {
  return (
    <Layout narrow>
      <div className="page-head">
        <div>
          <div className="page-eyebrow">HELP DESK</div>
          <h1>Support</h1>
          <p>Need help with a booking, a listing, or a repair request?</p>
        </div>
      </div>
      <div className="card">
        <h3>Contact the AgriAid team</h3>
        <p className="helper-text">This is a student project (Software Engineering Lab) — for the demo, reach the team directly rather than through a live helpdesk.</p>
      </div>
    </Layout>
  );
}
