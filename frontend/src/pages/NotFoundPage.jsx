import { Link } from "react-router-dom";

const NotFoundPage = () => (
  <section className="container narrow">
    <div className="card">
      <h2>Page not found</h2>
      <Link className="btn" to="/login">
        Go to Login
      </Link>
    </div>
  </section>
);

export default NotFoundPage;
