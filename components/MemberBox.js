import Subscribe from './Subscribe';

export default function MemberBoxes() {
  return (
    <section className="duo" id="newsletter">
      <div className="box">
        <h3>The weekly brief</h3>
        <p>The best pieces from young writers, in your inbox every Sunday. Free.</p>
        <Subscribe />
      </div>
    </section>
  );
}
