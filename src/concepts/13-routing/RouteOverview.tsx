import { Link } from 'react-router-dom';

const PRODUCTS = [
  { id: 1, name: 'Mechanical keyboard', price: 7500 },
  { id: 2, name: 'Noise-cancelling headphones', price: 24000 },
  { id: 3, name: 'Standing desk', price: 32000 },
];

/** The index child route for /routing. */
export default function RouteOverview() {
  return (
    <div>
      <h3 style={{ marginTop: 0 }}>Overview (index child route)</h3>
      <p className="muted" style={{ fontSize: '.88rem' }}>
        This is what renders at <code className="inline">/routing</code>. Follow a link to see the
        parameterised route.
      </p>
      <ul className="tight">
        {PRODUCTS.map((product) => (
          <li key={product.id}>
            {/* Build the path from parts - never string-concatenate. */}
            <Link to={`/routing/detail/${product.id}`} state={{ from: 'overview' }}>
              {product.name}
            </Link>{' '}
            <span className="badge badge--react">&#8377;{product.price.toLocaleString('en-IN')}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
