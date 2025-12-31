import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api.js";
import Loading from "../components/Loading.jsx";
import ErrorAlert from "../components/ErrorAlert.jsx";

const WatchlistPage = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [coinId, setCoinId] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const fetchWatchlist = async () => {
    setError("");
    try {
      const { data } = await api.get("/api/watchlist");
      const enriched = await Promise.all(
        data.items.map(async (item) => {
          try {
            const { data: coinData } = await api.get(`/api/coins/${item.coinId}`);
            return { ...item, coin: coinData.coin };
          } catch (err) {
            return { ...item, error: err.message };
          }
        })
      );
      setItems(enriched);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWatchlist();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!coinId) return;
    setActionLoading(true);
    setError("");
    try {
      await api.post("/api/watchlist", { coinId: coinId.trim().toLowerCase() });
      setCoinId("");
      fetchWatchlist();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleRemove = async (id) => {
    setActionLoading(true);
    setError("");
    try {
      await api.delete(`/api/watchlist/${id}`);
      fetchWatchlist();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading(false);
    }
  };

  const refreshPrices = async () => {
    setRefreshing(true);
    await fetchWatchlist();
    setRefreshing(false);
  };

  if (loading) return <Loading />;

  return (
    <div>
      <div className="d-flex align-items-center justify-content-between mb-3 text-light">
        <h2 className="mb-0">Watchlist</h2>
        <button className="btn btn-sm btn-outline-light" onClick={refreshPrices} disabled={refreshing}>
          {refreshing ? "Refreshing..." : "Refresh prices"}
        </button>
      </div>
      <ErrorAlert message={error} />

      <form className="row g-2 mb-3" onSubmit={handleAdd}>
        <div className="col-sm-8 col-md-6">
          <input
            type="text"
            className="form-control"
            placeholder="CoinGecko coinId (e.g., bitcoin)"
            value={coinId}
            onChange={(e) => setCoinId(e.target.value)}
            required
          />
        </div>
        <div className="col-auto">
          <button className="btn btn-primary" type="submit" disabled={actionLoading}>
            {actionLoading ? "Adding..." : "Add"}
          </button>
        </div>
      </form>

      {items.length === 0 ? (
        <p className="text-muted">No watchlist items yet.</p>
      ) : (
        <div className="table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>Coin</th>
                <th>Price</th>
                <th>24h</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const price = item.coin?.market_data?.current_price?.usd;
                const change = item.coin?.market_data?.price_change_percentage_24h;
                return (
                  <tr key={item._id}>
                    <td className="text-capitalize">
                      <Link to={`/coin/${item.coinId}`}>{item.coin?.name || item.coinId}</Link>
                    </td>
                    <td>{price ? `$${price.toFixed(2)}` : "-"}</td>
                    <td className={change >= 0 ? "text-success" : "text-danger"}>
                      {change ? `${change.toFixed(2)}%` : "-"}
                    </td>
                    <td>
                      <button
                        className="btn btn-outline-danger btn-sm"
                        onClick={() => handleRemove(item._id)}
                        disabled={actionLoading}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default WatchlistPage;
