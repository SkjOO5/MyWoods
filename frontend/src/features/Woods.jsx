import { useState, useEffect } from "react";
import Card from "../components/molecule/card";
import CardData from "../sampleData/cardData";
import { API_BASE } from "../config";

const API = `${API_BASE}/api/listings`;

const WoodsPage = () => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchListings = async () => {
      try {
        const res = await fetch(API);
        if (!res.ok) throw new Error("Could not load database listings");
        const data = await res.json();
        setListings(data.length > 0 ? data : CardData);
      } catch (err) {
        console.warn("Backend listings fetch failed, falling back to static data:", err.message);
        setListings(CardData);
      } finally {
        setLoading(false);
      }
    };
    fetchListings();
  }, []);

  return (
    <>
      <section className="section" style={{ paddingBottom: 0 }}>
        <div className="section-head">
          <span className="section-tag">All Stays</span>
          <h2>Every cabin, treehouse, and cottage</h2>
          <p>Filter by the kind of quiet you're looking for.</p>
        </div>
      </section>

      {loading ? (
        <div className="cms-loading">Loading cabin stays...</div>
      ) : (
        <div className="cardsClass">
          {listings.map((item) => (
            <Card key={item._id || item.id} item={item} />
          ))}
        </div>
      )}
    </>
  );
};

export default WoodsPage;
