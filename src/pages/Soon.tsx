import { Link } from "react-router";

export default function Soon() {
  return (
    <section className="soon">
      <h1 className="serif">coming soon.</h1>
      <Link to="/" className="pill">back home _&gt;</Link>
    </section>
  );
}
