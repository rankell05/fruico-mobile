import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { X, Heart, ShoppingCart, Trash2, Snowflake } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { toggleFavorite, clearFavorites } from '../redux/favoritesSlice';
import { addToCart } from '../redux/cartSlice';

export default function FavoritesModal({ isOpen, onClose, onNotify, products }) {
  const dispatch = useDispatch();
  const favoriteIds = useSelector((state) => state.favorites.items);
  const [allProducts, setAllProducts] = useState(products || PRODUCTS);

  useEffect(() => {
    if (products && products.length > 0) {
      setAllProducts(products);
      return;
    }
    fetch('http://localhost:5000/api/products')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setAllProducts(data);
        }
      })
      .catch(() => {});
  }, [products]);

  if (!isOpen) return null;

  // Récupérer les objets complets des produits favoris en gérant à la fois les IDs MongoDB et numériques
  const favoriteProducts = allProducts.filter((p, index) => {
    if (!p) return false;
    const pId = p.id || p._id;
    return (
      favoriteIds.includes(pId) ||
      favoriteIds.includes(p._id) ||
      favoriteIds.includes(String(pId)) ||
      favoriteIds.includes(Number(pId)) ||
      favoriteIds.includes(index + 1) ||
      favoriteIds.includes(String(index + 1)) ||
      PRODUCTS.some(
        (staticP, sIdx) =>
          staticP.name === p.name && (favoriteIds.includes(staticP.id) || favoriteIds.includes(sIdx + 1))
      )
    );
  });

  const handleAddToCart = (product) => {
    dispatch(addToCart({ product, quantity: 1 }));
    if (onNotify) {
      onNotify(`❄️ ${product.name} ajouté au panier !`);
    }
  };

  const handleRemoveFavorite = (productId, name) => {
    dispatch(toggleFavorite(productId));
    if (onNotify) {
      onNotify(`Retiré des favoris`);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="favorites-modal-dialog" onClick={(e) => e.stopPropagation()}>
        {/* En-tête */}
        <div className="favorites-header">
          <div className="favorites-title-box">
            <Heart size={22} className="text-royal fill-royal" />
            <h2 className="favorites-title">Mes Fruits Coup de Cœur</h2>
            <span className="favorites-counter-badge">
              {favoriteProducts.length} favori{favoriteProducts.length > 1 ? 's' : ''}
            </span>
          </div>

          <button onClick={onClose} className="modal-close-btn" aria-label="Fermer">
            <X size={20} />
          </button>
        </div>

        {/* Corps des favoris */}
        <div className="favorites-body">
          {favoriteProducts.length === 0 ? (
            <div className="favorites-empty-state">
              <div className="empty-fav-icon-box">
                <Heart size={38} className="text-muted" />
              </div>
              <h3>Aucun favori pour le moment</h3>
              <p>
                Cliquez sur le petit cœur d'un fruit pour le retrouver facilement ici plus tard.
              </p>
              <button onClick={onClose} className="btn-primary mt-4">
                Découvrir le catalogue
              </button>
            </div>
          ) : (
            <div className="favorites-list">
              {favoriteProducts.map((product) => {
                const prodId = product.id || product._id;
                return (
                  <div key={prodId} className="favorite-item-card">
                    <img
                      src={product.image || product.imageUrl || '/images/products/fraises.jpg'}
                      alt={product.name}
                      className="favorite-item-img"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = '/images/products/fraises.jpg';
                      }}
                    />

                    <div className="favorite-item-info">
                      <span className="favorite-item-cat">
                        {product.categoryName || 'Fruit Surgelé'} • {product.weight || '1 kg'}
                      </span>
                      <h4 className="favorite-item-title">{product.name}</h4>
                      <div className="favorite-item-price">
                        {product.price?.toLocaleString()} <span className="dzd-currency">DZD</span>
                      </div>
                    </div>

                    <div className="favorite-item-actions">
                      <button
                        onClick={() => handleAddToCart(product)}
                        className="btn-primary btn-sm"
                        title="Ajouter au panier"
                      >
                        <ShoppingCart size={15} />
                        <span>Ajouter</span>
                      </button>

                      <button
                        onClick={() => handleRemoveFavorite(prodId, product.name)}
                        className="favorite-remove-btn"
                        title="Retirer des favoris"
                        aria-label="Supprimer"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Pied de la modale */}
        {favoriteProducts.length > 0 && (
          <div className="favorites-footer">
            <button
              onClick={() => {
                dispatch(clearFavorites());
                if (onNotify) onNotify('Tous les favoris ont été effacés');
              }}
              className="clear-favorites-btn"
            >
              <Trash2 size={14} />
              <span>Tout effacer</span>
            </button>

            <button onClick={onClose} className="btn-primary">
              Continuer mes achats
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
