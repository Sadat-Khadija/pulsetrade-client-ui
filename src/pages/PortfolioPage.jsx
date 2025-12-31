import { useEffect, useState } from "react";
import api from "../services/api.js";
import Loading from "../components/Loading.jsx";
import ErrorAlert from "../components/ErrorAlert.jsx";

const PortfolioPage = () => {
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPortfolio = async () => {
      setError("");
      try {
        const { data } = await api.get("/api/portfolio");
        setPortfolio(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchPortfolio();
  }, []);

  if (loading) return <Loading />;

  return (
    <div>
      <h2 className="mb-4">Portfolio</h2>
      <ErrorAlert message={error} />
      {portfolio && (
        <>
          <div className="row g-3 mb-3">
            <div className="col-md-4">
              <div className="card shadow-sm">
                <div className="card-body">
                  <h6 className="text-muted">Total Value</h6>
                  <h4>${portfolio.totalPortfolioValue.toFixed(2)}</h4>
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card shadow-sm">
                <div className="card-body">
                  <h6 className="text-muted">Holdings Value</h6>
                  <h4>${portfolio.holdingsValue.toFixed(2)}</h4>
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card shadow-sm">
                <div className="card-body">
                  <h6 className="text-muted">Cash</h6>
                  <h4>${portfolio.cashBalance.toFixed(2)}</h4>
                </div>
              </div>
            </div>
          </div>

          <div className="table-responsive">
            <table className="table align-middle">
              <thead>
                <tr>
                  <th>Coin</th>
                  <th>Quantity</th>
                  <th>Price</th>
                  <th>Value</th>
                </tr>
              </thead>
              <tbody>
                {portfolio.holdings.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="text-center text-muted">
                      No holdings yet.
                    </td>
                  </tr>
                ) : (
                  portfolio.holdings.map((h) => (
                    <tr key={h.coinId}>
                      <td className="text-capitalize">{h.coinId}</td>
                      <td>{h.quantity}</td>
                      <td>${h.currentPrice.toFixed(2)}</td>
                      <td>${h.marketValue.toFixed(2)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default PortfolioPage;
