import React, { useState, useEffect, useMemo } from 'react';
import { 
  ShieldCheck, 
  X, 
  BarChart3, 
  Package, 
  ShoppingBag, 
  Users, 
  AlertTriangle, 
  Plus, 
  Edit3, 
  Trash2, 
  RotateCw, 
  Search, 
  CheckCircle2, 
  Clock, 
  Truck, 
  DollarSign, 
  ExternalLink,
  ChevronRight,
  TrendingUp,
  Boxes
} from 'lucide-react';
import { productAPI, orderAPI, authAPI } from '../services/api';
import './AdminDashboard.css';

// Preset local images available in Fruico
const AVAILABLE_IMAGES = [
  { label: 'Fraises de Tipaza (Rouge vif)', value: '/images/products/fraises.jpg' },
  { label: 'Fraises IQF Vue Rapprochée', value: '/images/products/fraises-detail.jpg' },
  { label: 'Framboises Sauvages', value: '/images/products/framboises.jpg' },
  { label: 'Myrtilles Boréales', value: '/images/products/myrtilles.jpg' },
  { label: 'Mûres Noires Sauvages', value: '/images/products/mures.jpg' },
  { label: 'Cerises Noires de Miliana', value: '/images/products/cerises.jpg' },
  { label: 'Mangue Alphonso en Cubes', value: '/images/products/mangue.jpg' },
  { label: 'Ananas Victoria Morceaux', value: '/images/products/ananas.jpg' },
  { label: 'Fruits de la Passion', value: '/images/products/passion.jpg' },
  { label: 'Papaye Tropicale en Dés', value: '/images/products/papaye.jpg' },
  { label: 'Kiwi Tranches IQF', value: '/images/products/kiwi.jpg' },
  { label: 'Abricots d\'Or de Batna', value: '/images/products/abricots.jpg' },
  { label: 'Pêches Blanches de Médéa', value: '/images/products/peches.jpg' },
  { label: 'Canneberges Rouges (Cranberries)', value: '/images/products/canneberges.jpg' },
  { label: 'Trio Fruits Rouges Prestige', value: '/images/products/fruits-mix.jpg' },
  { label: 'Mélange Smoothie Exotique', value: '/images/products/smoothie-tropical.jpg' },
  { label: 'Mix Smoothie Vert Détox', value: '/images/products/smoothie-vert.jpg' }
];

export default function AdminDashboard({ 
  isOpen, 
  onClose, 
  currentUser, 
  productsList = [], 
  onProductsUpdate, 
  onNotify 
}) {
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'products' | 'orders' | 'users'
  const [products, setProducts] = useState(productsList);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState({ text: '', type: '' });

  // Filtering & Search
  const [productSearch, setProductSearch] = useState('');
  const [productCategoryFilter, setProductCategoryFilter] = useState('all');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');

  // Modal State for Create/Edit Product
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState({
    name: '',
    category: 'fruits-rouges',
    price: 1200,
    oldPrice: 0,
    stock: 50,
    origin: 'Algérie',
    packaging: '1kg',
    imageUrl: '/images/products/fraises.jpg',
    description: '',
    badge: '',
    badgeType: 'frost',
    isAlgerian: true
  });

  // Keep internal products synced with parent props
  useEffect(() => {
    if (productsList && productsList.length > 0) {
      setProducts(productsList);
    }
  }, [productsList]);

  // Load backend data on open
  useEffect(() => {
    if (isOpen) {
      loadDashboardData();
    }
  }, [isOpen]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Orders
      const ordersData = await orderAPI.getAll().catch(() => []);
      if (Array.isArray(ordersData)) {
        setOrders(ordersData);
      }

      // 2. Fetch Users
      const usersData = await authAPI.getUsers().catch(() => []);
      if (Array.isArray(usersData)) {
        setUsers(usersData);
      }

      // 3. Refresh Products
      const prodsData = await productAPI.getAll().catch(() => []);
      if (Array.isArray(prodsData) && prodsData.length > 0) {
        setProducts(prodsData);
        if (onProductsUpdate) onProductsUpdate(prodsData);
      }
    } catch (err) {
      console.error('Erreur chargement dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const showFeedback = (text, type = 'success') => {
    setStatusMessage({ text, type });
    if (onNotify) onNotify(text);
    setTimeout(() => {
      setStatusMessage({ text: '', type: '' });
    }, 4000);
  };

  // ==========================================
  // KPIs & Calculations
  // ==========================================
  const kpis = useMemo(() => {
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);
    
    const pendingOrders = orders.filter(o => o.status === 'En attente').length;
    const confirmedOrders = orders.filter(o => o.status === 'Confirmée').length;
    const deliveringOrders = orders.filter(o => o.status === 'En cours de livraison').length;
    const deliveredOrders = orders.filter(o => o.status === 'Livrée').length;

    const totalProductsCount = products.length;
    const lowStockItems = products.filter(p => {
      const stockVal = p.stock !== undefined ? p.stock : p.stockCount;
      return Number(stockVal) < 20;
    });

    const totalUsersCount = users.length;
    const adminCount = users.filter(u => u.role === 'admin').length;

    return {
      totalOrders,
      totalRevenue,
      pendingOrders,
      confirmedOrders,
      deliveringOrders,
      deliveredOrders,
      totalProductsCount,
      lowStockItems,
      totalUsersCount,
      adminCount
    };
  }, [orders, products, users]);

  // ==========================================
  // Product CRUD Handlers
  // ==========================================
  const handleOpenAddProduct = () => {
    setEditingProduct(null);
    setProductForm({
      name: '',
      category: 'fruits-rouges',
      price: 1200,
      oldPrice: 0,
      stock: 50,
      origin: 'Algérie (Tipaza)',
      packaging: '1kg',
      imageUrl: '/images/products/fraises.jpg',
      description: 'Fruits surgelés selon le procédé IQF préservant toutes les vitamines et la saveur naturelle.',
      badge: 'Nouveau',
      badgeType: 'new',
      isAlgerian: true
    });
    setIsProductModalOpen(true);
  };

  const handleOpenEditProduct = (prod) => {
    setEditingProduct(prod);
    setProductForm({
      name: prod.name || '',
      category: prod.category || 'fruits-rouges',
      price: prod.price || 0,
      oldPrice: prod.oldPrice || 0,
      stock: prod.stock !== undefined ? prod.stock : (prod.stockCount || 0),
      origin: prod.origin || 'Algérie',
      packaging: prod.packaging || '1kg',
      imageUrl: prod.imageUrl || prod.image || '/images/products/fraises.jpg',
      description: prod.description || '',
      badge: prod.badge || '',
      badgeType: prod.badgeType || 'frost',
      isAlgerian: prod.isAlgerian !== undefined ? prod.isAlgerian : true
    });
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        // UPDATE
        const prodId = editingProduct._id || editingProduct.id;
        const updated = await productAPI.update(prodId, productForm);
        showFeedback(`✅ Produit "${productForm.name}" modifié avec succès !`);
        
        // Refresh local list
        setProducts(prev => prev.map(p => (p._id === prodId || p.id === prodId ? { ...p, ...updated } : p)));
      } else {
        // CREATE
        const created = await productAPI.create(productForm);
        showFeedback(`🎉 Nouveau produit "${productForm.name}" ajouté au catalogue !`);
        setProducts(prev => [created, ...prev]);
      }

      setIsProductModalOpen(false);
      // Reload from backend to keep everything synchronized
      const allUpdated = await productAPI.getAll();
      if (Array.isArray(allUpdated)) {
        setProducts(allUpdated);
        if (onProductsUpdate) onProductsUpdate(allUpdated);
      }
    } catch (err) {
      showFeedback(`Erreur : ${err.message || 'Impossible d\'enregistrer le produit.'}`, 'error');
    }
  };

  const handleDeleteProduct = async (prod) => {
    const prodId = prod._id || prod.id;
    if (!window.confirm(`Confirmer la suppression du produit "${prod.name}" ? Cette action est irréversible.`)) {
      return;
    }

    try {
      await productAPI.delete(prodId);
      showFeedback(`🗑️ Produit "${prod.name}" supprimé.`);
      setProducts(prev => prev.filter(p => p._id !== prodId && p.id !== prodId));
      if (onProductsUpdate) {
        onProductsUpdate(products.filter(p => p._id !== prodId && p.id !== prodId));
      }
    } catch (err) {
      showFeedback(`Erreur suppression : ${err.message}`, 'error');
    }
  };

  const handleRestockQuick = async (prod, addKg = 20) => {
    const prodId = prod._id || prod.id;
    const currentStock = Number(prod.stock !== undefined ? prod.stock : prod.stockCount) || 0;
    const newStock = currentStock + addKg;

    try {
      await productAPI.update(prodId, { stock: newStock, stockCount: newStock, inStock: true });
      showFeedback(`📦 +${addKg} kg ajoutés au stock de "${prod.name}" (Total : ${newStock} kg)`);
      
      setProducts(prev => prev.map(p => {
        if (p._id === prodId || p.id === prodId) {
          return { ...p, stock: newStock, stockCount: newStock, inStock: true };
        }
        return p;
      }));

      if (onProductsUpdate) {
        onProductsUpdate(products.map(p => {
          if (p._id === prodId || p.id === prodId) {
            return { ...p, stock: newStock, stockCount: newStock, inStock: true };
          }
          return p;
        }));
      }
    } catch (err) {
      showFeedback(`Erreur de réapprovisionnement : ${err.message}`, 'error');
    }
  };

  // ==========================================
  // Order Handlers
  // ==========================================
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await orderAPI.updateStatus(orderId, newStatus);
      showFeedback(`Statut de la commande mis à jour : "${newStatus}"`);
      setOrders(prev => prev.map(o => (o._id === orderId || o.orderRef === orderId ? { ...o, status: newStatus } : o)));
    } catch (err) {
      showFeedback(`Erreur mise à jour statut : ${err.message}`, 'error');
    }
  };

  const handleDeleteOrder = async (order) => {
    const id = order._id || order.orderRef;
    if (!window.confirm(`Supprimer la commande réf. ${order.orderRef} ?`)) {
      return;
    }

    try {
      await orderAPI.delete(id);
      showFeedback(`Commande ${order.orderRef} supprimée.`);
      setOrders(prev => prev.filter(o => o._id !== id && o.orderRef !== id));
    } catch (err) {
      showFeedback(`Erreur suppression commande : ${err.message}`, 'error');
    }
  };

  // Filtered Products
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchSearch = p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
        (p.origin && p.origin.toLowerCase().includes(productSearch.toLowerCase()));
      const matchCategory = productCategoryFilter === 'all' || p.category === productCategoryFilter;
      return matchSearch && matchCategory;
    });
  }, [products, productSearch, productCategoryFilter]);

  // Filtered Orders
  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      const query = orderSearch.toLowerCase();
      const matchSearch = (o.orderRef && o.orderRef.toLowerCase().includes(query)) ||
        (o.customer?.fullName && o.customer.fullName.toLowerCase().includes(query)) ||
        (o.customer?.phone && o.customer.phone.includes(query)) ||
        (o.customer?.wilayaName && o.customer.wilayaName.toLowerCase().includes(query));
      const matchStatus = orderStatusFilter === 'all' || o.status === orderStatusFilter;
      return matchSearch && matchStatus;
    });
  }, [orders, orderSearch, orderStatusFilter]);

  if (!isOpen) return null;

  return (
    <div className="admin-modal-overlay" onClick={onClose}>
      <div className="admin-dashboard-container" onClick={(e) => e.stopPropagation()}>
        
        {/* 1. TOP HEADER */}
        <div className="admin-header">
          <div className="admin-header-left">
            <div className="admin-header-icon">
              <ShieldCheck size={26} />
            </div>
            <div>
              <h2 className="admin-header-title">
                Fruico Admin &middot; Espace Gestion
              </h2>
              <p className="admin-header-subtitle">
                Supervision du catalogue, commandes clients 58 Wilayas & utilisateurs
              </p>
            </div>
          </div>

          <div className="admin-header-actions">
            {currentUser && (
              <div className="admin-user-pill hide-mobile">
                <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#4ade80' }} />
                <span><strong>{currentUser.name}</strong> ({currentUser.role || 'Admin'})</span>
              </div>
            )}
            <button 
              className="admin-refresh-btn" 
              onClick={loadDashboardData}
              title="Rafraîchir les données"
              disabled={loading}
            >
              <RotateCw size={18} className={loading ? 'animate-spin' : ''} />
            </button>
            <button 
              className="admin-close-btn" 
              onClick={onClose}
              title="Retour à la boutique"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* 2. TABS BAR */}
        <div className="admin-tabs-bar">
          <button 
            className={`admin-tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <BarChart3 size={18} />
            <span>Vue d'Ensemble & KPIs</span>
          </button>

          <button 
            className={`admin-tab-btn ${activeTab === 'products' ? 'active' : ''}`}
            onClick={() => setActiveTab('products')}
          >
            <Package size={18} />
            <span>Catalogue Produits</span>
            <span className="admin-tab-count">{products.length}</span>
          </button>

          <button 
            className={`admin-tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            <ShoppingBag size={18} />
            <span>Commandes Clients</span>
            <span className="admin-tab-count">{orders.length}</span>
          </button>

          <button 
            className={`admin-tab-btn ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            <Users size={18} />
            <span>Comptes Utilisateurs</span>
            <span className="admin-tab-count">{users.length}</span>
          </button>
        </div>

        {/* 3. MAIN BODY */}
        <div className="admin-body">
          {/* Notification Feedback */}
          {statusMessage.text && (
            <div className={`admin-alert-banner ${statusMessage.type === 'error' ? 'error' : 'success'}`}>
              <span>{statusMessage.text}</span>
              <button 
                onClick={() => setStatusMessage({ text: '', type: '' })}
                style={{ background: 'none', border: 'none', cursor: 'pointer' }}
              >
                <X size={16} />
              </button>
            </div>
          )}

          {/* ========================================================
              TAB 1 : OVERVIEW / KPIS
              ======================================================== */}
          {activeTab === 'overview' && (
            <div>
              {/* 4 Primary Metric Cards */}
              <div className="admin-kpi-grid">
                {/* Revenue */}
                <div className="admin-kpi-card">
                  <div className="admin-kpi-icon-wrap" style={{ background: '#ecfdf5', color: '#059669' }}>
                    <DollarSign size={24} />
                  </div>
                  <div className="admin-kpi-info">
                    <div className="admin-kpi-label">Chiffre d'Affaires</div>
                    <div className="admin-kpi-value">{kpis.totalRevenue.toLocaleString()} <small style={{ fontSize: '1rem' }}>DZD</small></div>
                    <div className="admin-kpi-subtext">Total des commandes enregistrées</div>
                  </div>
                </div>

                {/* Orders */}
                <div className="admin-kpi-card">
                  <div className="admin-kpi-icon-wrap" style={{ background: '#eff6ff', color: '#2563eb' }}>
                    <ShoppingBag size={24} />
                  </div>
                  <div className="admin-kpi-info">
                    <div className="admin-kpi-label">Commandes Totales</div>
                    <div className="admin-kpi-value">{kpis.totalOrders}</div>
                    <div className="admin-kpi-subtext">
                      {kpis.pendingOrders} en attente &middot; {kpis.deliveredOrders} livrées
                    </div>
                  </div>
                </div>

                {/* Products */}
                <div className="admin-kpi-card">
                  <div className="admin-kpi-icon-wrap" style={{ background: '#f5f3ff', color: '#7c3aed' }}>
                    <Package size={24} />
                  </div>
                  <div className="admin-kpi-info">
                    <div className="admin-kpi-label">Fruits au Catalogue</div>
                    <div className="admin-kpi-value">{kpis.totalProductsCount}</div>
                    <div className="admin-kpi-subtext">
                      {kpis.lowStockItems.length > 0 
                        ? `⚠️ ${kpis.lowStockItems.length} produit(s) stock bas` 
                        : '✅ Stocks tous nominaux'}
                    </div>
                  </div>
                </div>

                {/* Users */}
                <div className="admin-kpi-card">
                  <div className="admin-kpi-icon-wrap" style={{ background: '#fffbeb', color: '#d97706' }}>
                    <Users size={24} />
                  </div>
                  <div className="admin-kpi-info">
                    <div className="admin-kpi-label">Utilisateurs Enregistrés</div>
                    <div className="admin-kpi-value">{kpis.totalUsersCount}</div>
                    <div className="admin-kpi-subtext">{kpis.adminCount} administrateurs</div>
                  </div>
                </div>
              </div>

              {/* Low Stock Alerts Section */}
              <div className="admin-section">
                <div className="admin-section-header">
                  <h3 className="admin-section-title">
                    <AlertTriangle size={20} color={kpis.lowStockItems.length > 0 ? '#ef4444' : '#10b981'} />
                    <span>Surveillance des Stocks Critiques (&lt; 20 kg)</span>
                  </h3>
                  <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
                    {kpis.lowStockItems.length} référence(s) nécessitant un réapprovisionnement
                  </span>
                </div>

                {kpis.lowStockItems.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '1.5rem', color: '#059669', background: '#ecfdf5', borderRadius: '8px' }}>
                    <CheckCircle2 size={32} style={{ margin: '0 auto 0.5rem auto' }} />
                    <p style={{ margin: 0, fontWeight: 600 }}>Tous les stocks sont optimaux (aucun produit sous le seuil des 20 kg).</p>
                  </div>
                ) : (
                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Aperçu</th>
                          <th>Produit</th>
                          <th>Rayon</th>
                          <th>Prix / kg</th>
                          <th>Stock Actuel</th>
                          <th>Action Rapide</th>
                        </tr>
                      </thead>
                      <tbody>
                        {kpis.lowStockItems.map(item => {
                          const stockCount = item.stock !== undefined ? item.stock : item.stockCount;
                          return (
                            <tr key={item._id || item.id}>
                              <td>
                                <img 
                                  src={item.imageUrl || item.image} 
                                  alt={item.name} 
                                  className="admin-prod-thumb" 
                                  onError={(e) => { e.currentTarget.src = '/images/products/fraises.jpg'; }}
                                />
                              </td>
                              <td><strong>{item.name}</strong></td>
                              <td>{item.category}</td>
                              <td>{item.price} DZD</td>
                              <td>
                                <span className="stock-badge stock-low">
                                  {stockCount} kg
                                </span>
                              </td>
                              <td>
                                <button 
                                  onClick={() => handleRestockQuick(item, 20)}
                                  className="admin-action-btn restock"
                                >
                                  <Plus size={14} />
                                  <span>+20 kg</span>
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

              {/* Recent Orders Overview */}
              <div className="admin-section">
                <div className="admin-section-header">
                  <h3 className="admin-section-title">
                    <Clock size={20} color="#1b2cc1" />
                    <span>Dernières Commandes Clients</span>
                  </h3>
                  <button 
                    onClick={() => setActiveTab('orders')}
                    style={{ background: 'none', border: 'none', color: '#1b2cc1', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
                  >
                    <span>Voir toutes les commandes</span>
                    <ChevronRight size={16} />
                  </button>
                </div>

                {orders.length === 0 ? (
                  <p style={{ color: '#64748b', textAlign: 'center', padding: '1rem' }}>
                    Aucune commande enregistrée pour le moment.
                  </p>
                ) : (
                  <div className="admin-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Réf Commande</th>
                          <th>Client</th>
                          <th>Wilaya</th>
                          <th>Articles</th>
                          <th>Total</th>
                          <th>Statut Actuel</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.slice(0, 5).map(ord => (
                          <tr key={ord._id || ord.orderRef}>
                            <td><strong>{ord.orderRef}</strong></td>
                            <td>{ord.customer?.fullName}</td>
                            <td>{ord.customer?.wilayaName || `Wilaya ${ord.customer?.wilayaCode}`}</td>
                            <td>{ord.items?.length || 0} produit(s)</td>
                            <td><strong>{ord.totalAmount?.toLocaleString()} DZD</strong></td>
                            <td>
                              <select
                                value={ord.status}
                                onChange={(e) => handleUpdateOrderStatus(ord._id || ord.orderRef, e.target.value)}
                                className={`admin-status-select ${
                                  ord.status === 'En attente' ? 'en-attente' :
                                  ord.status === 'Confirmée' ? 'confirmee' :
                                  ord.status === 'En cours de livraison' ? 'en-cours' : 'livree'
                                }`}
                              >
                                <option value="En attente">En attente</option>
                                <option value="Confirmée">Confirmée</option>
                                <option value="En cours de livraison">En cours de livraison</option>
                                <option value="Livrée">Livrée</option>
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ========================================================
              TAB 2 : PRODUCTS CATALOG CRUD
              ======================================================== */}
          {activeTab === 'products' && (
            <div>
              {/* Controls bar */}
              <div className="admin-controls-row">
                <div className="admin-search-box">
                  <Search size={18} color="#64748b" />
                  <input 
                    type="text" 
                    placeholder="Rechercher par nom de fruit ou origine..."
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    className="admin-search-input"
                  />
                  {productSearch && (
                    <button 
                      onClick={() => setProductSearch('')}
                      style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>

                <select 
                  value={productCategoryFilter}
                  onChange={(e) => setProductCategoryFilter(e.target.value)}
                  className="admin-select-filter"
                >
                  <option value="all">Tous les Rayons ({products.length})</option>
                  <option value="fruits-rouges">Fruits Rouges</option>
                  <option value="tropicaux">Fruits Exotiques</option>
                  <option value="verger-algerien">Verger Algérien</option>
                  <option value="smoothies-mix">Smoothies & Mix</option>
                </select>

                <button 
                  onClick={handleOpenAddProduct}
                  className="admin-primary-btn"
                >
                  <Plus size={18} />
                  <span>Nouveau Produit</span>
                </button>
              </div>

              {/* Products Table */}
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Image</th>
                      <th>Nom du Produit</th>
                      <th>Rayon</th>
                      <th>Prix / kg</th>
                      <th>Promo</th>
                      <th>Stock (kg)</th>
                      <th>Origine</th>
                      <th style={{ textAlign: 'center' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.length === 0 ? (
                      <tr>
                        <td colSpan="8" style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
                          Aucun produit ne correspond à votre recherche.
                        </td>
                      </tr>
                    ) : (
                      filteredProducts.map(prod => {
                        const stockVal = prod.stock !== undefined ? prod.stock : prod.stockCount;
                        const isLow = Number(stockVal) < 20;
                        const isMid = Number(stockVal) >= 20 && Number(stockVal) < 50;

                        return (
                          <tr key={prod._id || prod.id}>
                            <td>
                              <img 
                                src={prod.imageUrl || prod.image} 
                                alt={prod.name} 
                                className="admin-prod-thumb" 
                                onError={(e) => { e.currentTarget.src = '/images/products/fraises.jpg'; }}
                              />
                            </td>
                            <td>
                              <strong>{prod.name}</strong>
                              {prod.badge && (
                                <span style={{ marginLeft: 6, fontSize: '0.7rem', padding: '2px 6px', borderRadius: 4, background: '#dbeafe', color: '#1e40af' }}>
                                  {prod.badge}
                                </span>
                              )}
                            </td>
                            <td>
                              <span style={{ fontSize: '0.82rem', color: '#475569' }}>
                                {prod.category}
                              </span>
                            </td>
                            <td>
                              <strong>{prod.price} <small>DZD</small></strong>
                            </td>
                            <td>
                              {prod.oldPrice ? (
                                <span style={{ textDecoration: 'line-through', color: '#94a3b8', fontSize: '0.82rem' }}>
                                  {prod.oldPrice} DZD
                                </span>
                              ) : (
                                <span style={{ color: '#cbd5e1' }}>-</span>
                              )}
                            </td>
                            <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                <span className={`stock-badge ${isLow ? 'stock-low' : isMid ? 'stock-mid' : 'stock-high'}`}>
                                  {stockVal} kg
                                </span>
                                {isLow && (
                                  <button 
                                    onClick={() => handleRestockQuick(prod, 20)}
                                    title="Réapprovisionner +20 kg"
                                    className="admin-action-btn restock"
                                    style={{ padding: '2px 6px' }}
                                  >
                                    <Plus size={12} />
                                  </button>
                                )}
                              </div>
                            </td>
                            <td>
                              <span style={{ fontSize: '0.82rem' }}>
                                {prod.origin || 'Algérie'}
                              </span>
                            </td>
                            <td style={{ textAlign: 'center' }}>
                              <div style={{ display: 'inline-flex', gap: 6 }}>
                                <button 
                                  onClick={() => handleOpenEditProduct(prod)}
                                  className="admin-action-btn edit"
                                  title="Modifier ce produit"
                                >
                                  <Edit3 size={14} />
                                  <span>Modifier</span>
                                </button>
                                <button 
                                  onClick={() => handleDeleteProduct(prod)}
                                  className="admin-action-btn delete"
                                  title="Supprimer ce produit"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ========================================================
              TAB 3 : ORDERS MANAGEMENT
              ======================================================== */}
          {activeTab === 'orders' && (
            <div>
              {/* Controls bar */}
              <div className="admin-controls-row">
                <div className="admin-search-box">
                  <Search size={18} color="#64748b" />
                  <input 
                    type="text" 
                    placeholder="Filtrer par Réf commande, nom client, téléphone, wilaya..."
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    className="admin-search-input"
                  />
                  {orderSearch && (
                    <button 
                      onClick={() => setOrderSearch('')}
                      style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>

                <select 
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value)}
                  className="admin-select-filter"
                >
                  <option value="all">Tous les Statuts ({orders.length})</option>
                  <option value="En attente">En attente</option>
                  <option value="Confirmée">Confirmée</option>
                  <option value="En cours de livraison">En cours de livraison</option>
                  <option value="Livrée">Livrée</option>
                </select>
              </div>

              {/* Orders Table */}
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Réf. Commande</th>
                      <th>Date</th>
                      <th>Client</th>
                      <th>Coordonnées & Wilaya</th>
                      <th>Contenu Commande</th>
                      <th>Montant Total</th>
                      <th>Statut Suivi</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.length === 0 ? (
                      <tr>
                        <td colSpan="8" style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
                          Aucune commande ne correspond aux filtres.
                        </td>
                      </tr>
                    ) : (
                      filteredOrders.map(ord => {
                        const orderDate = ord.createdAt 
                          ? new Date(ord.createdAt).toLocaleDateString('fr-DZ', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
                          : 'Récemment';

                        return (
                          <tr key={ord._id || ord.orderRef}>
                            <td>
                              <strong style={{ color: '#1b2cc1' }}>{ord.orderRef}</strong>
                            </td>
                            <td style={{ fontSize: '0.8rem', color: '#64748b', whiteSpace: 'nowrap' }}>
                              {orderDate}
                            </td>
                            <td>
                              <strong>{ord.customer?.fullName}</strong>
                            </td>
                            <td>
                              <div style={{ fontSize: '0.82rem' }}>
                                <div>📞 {ord.customer?.phone}</div>
                                <div style={{ color: '#475569' }}>
                                  📍 <strong>{ord.customer?.wilayaName || `Wilaya ${ord.customer?.wilayaCode}`}</strong>
                                </div>
                                <div style={{ color: '#64748b', fontSize: '0.78rem' }}>
                                  {ord.customer?.address}
                                </div>
                              </div>
                            </td>
                            <td>
                              <div style={{ maxWidth: '220px', fontSize: '0.82rem' }}>
                                {ord.items && ord.items.map((it, idx) => (
                                  <div key={idx} style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                    &bull; <strong>{it.quantity}x</strong> {it.name}
                                  </div>
                                ))}
                              </div>
                            </td>
                            <td>
                              <strong>{ord.totalAmount?.toLocaleString()} DZD</strong>
                              <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Livraison incluse</div>
                            </td>
                            <td>
                              <select
                                value={ord.status}
                                onChange={(e) => handleUpdateOrderStatus(ord._id || ord.orderRef, e.target.value)}
                                className={`admin-status-select ${
                                  ord.status === 'En attente' ? 'en-attente' :
                                  ord.status === 'Confirmée' ? 'confirmee' :
                                  ord.status === 'En cours de livraison' ? 'en-cours' : 'livree'
                                }`}
                              >
                                <option value="En attente">En attente</option>
                                <option value="Confirmée">Confirmée</option>
                                <option value="En cours de livraison">En cours de livraison</option>
                                <option value="Livrée">Livrée</option>
                              </select>
                            </td>
                            <td>
                              <button 
                                onClick={() => handleDeleteOrder(ord)}
                                className="admin-action-btn delete"
                                title="Supprimer la commande"
                              >
                                <Trash2 size={14} />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ========================================================
              TAB 4 : USERS LIST
              ======================================================== */}
          {activeTab === 'users' && (
            <div>
              <div className="admin-section-header">
                <h3 className="admin-section-title">
                  <Users size={20} color="#1b2cc1" />
                  <span>Utilisateurs & Gestion des Accès ({users.length})</span>
                </h3>
                <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
                  Authentification sécurisée JWT & Mot de passe haché (bcrypt)
                </span>
              </div>

              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Nom de l'Utilisateur</th>
                      <th>Email Professionnel / Client</th>
                      <th>Rôle & Privilèges</th>
                      <th>Date d'Inscription</th>
                      <th>Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.length === 0 ? (
                      <tr>
                        <td colSpan="5" style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
                          Aucun compte utilisateur trouvé.
                        </td>
                      </tr>
                    ) : (
                      users.map(u => (
                        <tr key={u._id || u.id || u.email}>
                          <td>
                            <strong>{u.name}</strong>
                          </td>
                          <td>
                            <code style={{ fontSize: '0.85rem', color: '#1b2cc1' }}>{u.email}</code>
                          </td>
                          <td>
                            <span 
                              style={{
                                display: 'inline-block',
                                padding: '3px 8px',
                                borderRadius: 6,
                                fontWeight: 700,
                                fontSize: '0.78rem',
                                background: u.role === 'admin' ? '#fef3c7' : '#f1f5f9',
                                color: u.role === 'admin' ? '#92400e' : '#334155',
                                border: u.role === 'admin' ? '1px solid #fcd34d' : '1px solid #cbd5e1'
                              }}
                            >
                              {u.role === 'admin' ? '🛡️ Administrateur' : '👤 Client'}
                            </span>
                          </td>
                          <td style={{ fontSize: '0.82rem', color: '#64748b' }}>
                            {u.createdAt ? new Date(u.createdAt).toLocaleDateString('fr-DZ') : 'Enregistré'}
                          </td>
                          <td>
                            <span style={{ color: '#059669', fontWeight: 600, fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: 4 }}>
                              <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#10b981' }} />
                              Actif
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* ========================================================
            SUB-MODAL : CREATE / EDIT PRODUCT
            ======================================================== */}
        {isProductModalOpen && (
          <div className="admin-submodal-overlay" onClick={() => setIsProductModalOpen(false)}>
            <div className="admin-submodal-card" onClick={(e) => e.stopPropagation()}>
              <div className="admin-submodal-header">
                <h3 className="admin-submodal-title">
                  {editingProduct ? `Modifier : ${editingProduct.name}` : 'Ajouter un Nouveau Fruit au Catalogue'}
                </h3>
                <button 
                  onClick={() => setIsProductModalOpen(false)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
                >
                  <X size={20} />
                </button>
              </div>

              <form className="admin-form" onSubmit={handleSaveProduct}>
                <div className="admin-form-group">
                  <label className="admin-form-label">Nom du Fruit *</label>
                  <input 
                    type="text" 
                    required 
                    value={productForm.name}
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                    placeholder="Ex: Fraises de Tipaza IQF"
                    className="admin-form-input"
                  />
                </div>

                <div className="admin-form-row">
                  <div className="admin-form-group">
                    <label className="admin-form-label">Rayon / Catégorie *</label>
                    <select
                      value={productForm.category}
                      onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                      className="admin-form-select"
                    >
                      <option value="fruits-rouges">Fruits Rouges</option>
                      <option value="tropicaux">Fruits Exotiques</option>
                      <option value="verger-algerien">Verger Algérien</option>
                      <option value="smoothies-mix">Smoothies & Mix</option>
                    </select>
                  </div>

                  <div className="admin-form-group">
                    <label className="admin-form-label">Stock Initial (kg) *</label>
                    <input 
                      type="number" 
                      min="0"
                      required 
                      value={productForm.stock}
                      onChange={(e) => setProductForm({ ...productForm, stock: Number(e.target.value) })}
                      className="admin-form-input"
                    />
                  </div>
                </div>

                <div className="admin-form-row">
                  <div className="admin-form-group">
                    <label className="admin-form-label">Prix au kg (DZD) *</label>
                    <input 
                      type="number" 
                      min="0"
                      required 
                      value={productForm.price}
                      onChange={(e) => setProductForm({ ...productForm, price: Number(e.target.value) })}
                      className="admin-form-input"
                    />
                  </div>

                  <div className="admin-form-group">
                    <label className="admin-form-label">Ancien Prix (Promo DZD)</label>
                    <input 
                      type="number" 
                      min="0"
                      value={productForm.oldPrice}
                      onChange={(e) => setProductForm({ ...productForm, oldPrice: Number(e.target.value) })}
                      placeholder="0 si pas de promo"
                      className="admin-form-input"
                    />
                  </div>
                </div>

                <div className="admin-form-row">
                  <div className="admin-form-group">
                    <label className="admin-form-label">Origine / Terroir</label>
                    <input 
                      type="text" 
                      value={productForm.origin}
                      onChange={(e) => setProductForm({ ...productForm, origin: e.target.value })}
                      placeholder="Ex: Algérie (Tipaza), Médéa, etc."
                      className="admin-form-input"
                    />
                  </div>

                  <div className="admin-form-group">
                    <label className="admin-form-label">Conditionnement</label>
                    <select
                      value={productForm.packaging}
                      onChange={(e) => setProductForm({ ...productForm, packaging: e.target.value })}
                      className="admin-form-select"
                    >
                      <option value="1kg">Sachet hermétique 1 kg</option>
                      <option value="500g">Barquette fraîcheur 500 g</option>
                      <option value="2.5kg">Sachet Pro 2.5 kg</option>
                      <option value="Carton Pro 5kg">Carton Pro 5 kg</option>
                    </select>
                  </div>
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label">Illustration / Image du Fruit *</label>
                  <select
                    value={productForm.imageUrl}
                    onChange={(e) => setProductForm({ ...productForm, imageUrl: e.target.value })}
                    className="admin-form-select"
                    style={{ marginBottom: '0.5rem' }}
                  >
                    {AVAILABLE_IMAGES.map((img, idx) => (
                      <option key={idx} value={img.value}>{img.label} ({img.value})</option>
                    ))}
                  </select>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <img 
                      src={productForm.imageUrl} 
                      alt="Aperçu" 
                      style={{ width: 48, height: 48, borderRadius: 8, objectFit: 'cover', border: '1px solid #cbd5e1' }}
                      onError={(e) => { e.currentTarget.src = '/images/products/fraises.jpg'; }}
                    />
                    <input 
                      type="text"
                      value={productForm.imageUrl}
                      onChange={(e) => setProductForm({ ...productForm, imageUrl: e.target.value })}
                      placeholder="Ou saisissez une URL personnalisée"
                      className="admin-form-input"
                      style={{ flex: 1 }}
                    />
                  </div>
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label">Description Détaillée</label>
                  <textarea 
                    value={productForm.description}
                    onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                    className="admin-form-textarea"
                    placeholder="Détails gustatifs, variété, conseils d'utilisation..."
                  />
                </div>

                <div className="admin-form-actions">
                  <button 
                    type="button" 
                    onClick={() => setIsProductModalOpen(false)}
                    className="admin-cancel-btn"
                  >
                    Annuler
                  </button>
                  <button 
                    type="submit" 
                    className="admin-primary-btn"
                  >
                    {editingProduct ? 'Enregistrer les Modifications' : 'Créer le Produit'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
