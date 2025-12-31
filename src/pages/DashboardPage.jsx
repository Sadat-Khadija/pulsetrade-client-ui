import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api.js";
import Loading from "../components/Loading.jsx";
import ErrorAlert from "../components/ErrorAlert.jsx";

const FEATURED_COINS = ["bitcoin", "ethereum", "solana"];

const DashboardPage = () => {
  const [portfolio, setPortfolio] = useState(null);
  const [featured, setFeatured] = useState([]);
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const [depositAmount, setDepositAmount] = useState("");
  const [depositMessage, setDepositMessage] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [portfolioRes, featuredRes, newsRes] = await Promise.all([
          api.get("/api/portfolio"),
          Promise.all(FEATURED_COINS.map((id) => api.get(`/api/coins/${id}`))),
          api.get("/api/news")
        ]);
        setPortfolio(portfolioRes.data);
        setFeatured(featuredRes.map((r) => r.data.coin));
        setNews(newsRes.data.news || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const refreshFeatured = async () => {
    setRefreshing(true);
    try {
      const featuredRes = await Promise.all(FEATURED_COINS.map((id) => api.get(`/api/coins/${id}`)));
      setFeatured(featuredRes.map((r) => r.data.coin));
    } catch (err) {
      setError(err.message);
    } finally {
      setRefreshing(false);
    }
  };

  const handleDeposit = async (e) => {
    e.preventDefault();
    if (!depositAmount) return;
    setDepositMessage("");
    try {
      const { data } = await api.post("/api/portfolio/deposit", { amount: Number(depositAmount) });
      setPortfolio((p) => ({ ...(p || {}), cashBalance: data.cashBalance, totalPortfolioValue: (p?.holdingsValue || 0) + data.cashBalance }));
      setDepositMessage("Funds added.");
      setDepositAmount("");
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <Loading />;

  return (
    <div>
      <div className="hero mb-4 text-light">
        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
          <div>
            <div className="chip mb-2">
              <span className="badge bg-success">Live</span> Market snapshots via CoinGecko (free API)
            </div>
            <h2 className="mb-1">PulseTrade Dashboard</h2>
            <p className="mb-0 text-light">
              Track your paper portfolio, monitor live crypto prices, and trade instantly with fake cash.
            </p>
          </div>
          <Link className="btn btn-outline-light btn-lg" to="/watchlist">
            Build your watchlist
          </Link>
        </div>
      </div>
      <div className="row g-3 mb-3">
        <div className="col-md-6">
          <div className="card glass-card text-light">
            <div className="card-body">
              <h6 className="mb-2 text-muted">Add Practice Cash</h6>
              <form className="row g-2" onSubmit={handleDeposit}>
                <div className="col-8 col-sm-9">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    className="form-control"
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    placeholder="Amount (USD)"
                    required
                  />
                </div>
                <div className="col-4 col-sm-3 d-grid">
                  <button className="btn btn-primary" type="submit">
                    Add
                  </button>
                </div>
              </form>
              {depositMessage && <div className="small text-success mt-2">{depositMessage}</div>}
            </div>
          </div>
        </div>
      </div>
      <ErrorAlert message={error} />
      {portfolio && (
        <div className="row g-3">
          <div className="col-md-4">
            <div className="card glass-card text-light">
              <div className="card-body">
                <h6 className="text-muted">Total Portfolio Value</h6>
                <h3>${portfolio.totalPortfolioValue.toFixed(2)}</h3>
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card glass-card text-light">
              <div className="card-body">
                <h6 className="text-muted">Cash Balance</h6>
                <h3>${portfolio.cashBalance.toFixed(2)}</h3>
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card glass-card text-light">
              <div className="card-body">
                <h6 className="text-muted">Holdings Value</h6>
                <h3>${portfolio.holdingsValue.toFixed(2)}</h3>
              </div>
            </div>
          </div>
        </div>
      )}

      {featured.length > 0 && (
        <div className="mt-4">
          <div className="d-flex align-items-center justify-content-between mb-2 text-light">
            <h5 className="mb-0">Market Snapshot</h5>
            <button className="btn btn-sm btn-outline-light" onClick={refreshFeatured} disabled={refreshing}>
              {refreshing ? "Refreshing..." : "Refresh"}
            </button>
          </div>
          <div className="row g-3">
            {featured.map((coin) => {
              const price = coin.market_data?.current_price?.usd;
              const change = coin.market_data?.price_change_percentage_24h;
              return (
                <div className="col-md-4" key={coin.id}>
                  <div className="card glass-card text-light h-100">
                    <div className="card-body d-flex flex-column">
                      <div className="d-flex align-items-center justify-content-between">
                        <div className="d-flex align-items-center">
                          {coin.image?.thumb && (
                            <img src={coin.image.thumb} alt={coin.name} className="me-2" />
                          )}
                          <div>
                            <div className="fw-semibold text-capitalize">{coin.id}</div>
                            <small className="text-muted">{coin.symbol?.toUpperCase()}</small>
                          </div>
                        </div>
                        <div className="text-end">
                          <div className="fw-semibold">${price?.toFixed(2)}</div>
                          {change !== undefined && (
                            <div className={change >= 0 ? "text-success" : "text-danger"}>
                              {change.toFixed(2)}%
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="mt-3">
                        <Link to={`/coin/${coin.id}`} className="btn btn-outline-light btn-sm w-100">
                          Open &amp; Trade
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="mt-4">
        <h5>Top Holdings</h5>
        {!portfolio || portfolio.holdings.length === 0 ? (
          <p className="text-muted">No holdings yet. Make your first trade.</p>
        ) : (
          <div className="list-group">
            {portfolio.holdings
              .slice()
              .sort((a, b) => b.marketValue - a.marketValue)
              .slice(0, 3)
              .map((h) => (
                <div
                  key={h.coinId}
                  className="list-group-item list-group-item-action d-flex justify-content-between align-items-center"
                >
                  <div>
                    <Link to={`/coin/${h.coinId}`} className="fw-semibold text-capitalize text-decoration-none">
                      {h.coinId}
                    </Link>
                    <div>
                      <small className="text-muted">
                        {h.quantity} @ ${h.currentPrice.toFixed(2)}
                      </small>
                    </div>
                  </div>
                  <div className="d-flex align-items-center gap-3">
                    <div className="fw-bold">${h.marketValue.toFixed(2)}</div>
                    <Link to={`/coin/${h.coinId}`} className="btn btn-sm btn-primary">
                      Trade
                    </Link>
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>

      {news.length > 0 && (
        <div className="mt-4">
          <div className="d-flex align-items-center justify-content-between mb-2 text-light">
            <h5 className="mb-0">Market News (Practice Feed)</h5>
          </div>
          <div className="row g-3">
            {news.map((item) => (
              <div className="col-md-4" key={item.id}>
                <div className="card glass-card text-light h-100">
                  <div className="card-body">
                    <div className="small text-muted">{item.source}</div>
                    <h6 className="mt-1">{item.title}</h6>
                    <p className="small text-muted mb-2">{item.summary}</p>
                    <div className="small">
                      {new Date(item.publishedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardPage;
