
import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';

import {
  Search,
  SlidersHorizontal,
  RefreshCw,
  Package,
  Clock3,
  CheckCircle2,
  XCircle,
  ShoppingBag,
  UserRound,
  MapPin,
  CreditCard,
  Phone,
  Mail,
  CalendarDays,
  Eye,
  X,
  ChefHat,
  Truck,
} from 'lucide-react';

import './AdminOrders.css';
import { apiUrl } from '../../utils/api';

const API_URL = apiUrl('/api/orders');

const orderStatuses = [
  'Pending',
  'Confirmed',
  'Preparing',
  'Dispatched',
  'Delivered',
  'Cancelled',
];

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statistics, setStatistics] = useState(null);
  const [statisticsLoading, setStatisticsLoading] = useState(true);
  const [statisticsError, setStatisticsError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [updatingOrders, setUpdatingOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Fetch statistics independently so failures do not affect the order list.
  const fetchStatistics = useCallback(async () => {
    try {
      setStatisticsLoading(true);
      setStatisticsError('');

      const response = await fetch(`${API_URL}/statistics`, {
        credentials: 'include',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to fetch order statistics.');
      }

      const fetchedStatistics = data.data;
      const statisticKeys = [
        'totalOrders',
        'pendingOrders',
        'completedOrders',
        'cancelledOrders',
      ];

      if (
        !fetchedStatistics ||
        statisticKeys.some(
          (key) => !Number.isFinite(fetchedStatistics[key])
        )
      ) {
        throw new Error('The order statistics response is invalid.');
      }

      setStatistics(fetchedStatistics);
    } catch (err) {
      console.error('Fetch order statistics error:', err);
      setStatisticsError(err.message || 'Unable to fetch order statistics.');
    } finally {
      setStatisticsLoading(false);
    }
  }, []);

  // Fetch orders when the component loads.
  useEffect(() => {
    const controller = new AbortController();

    async function loadInitialOrders() {
      try {
        const response = await fetch(API_URL, {
          credentials: 'include',
          signal: controller.signal,
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || 'Unable to fetch orders.');
        }

        const fetchedOrders = Array.isArray(data.data)
          ? data.data
          : Array.isArray(data.orders)
            ? data.orders
            : Array.isArray(data)
              ? data
              : [];

        setOrders(fetchedOrders);
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Fetch orders error:', err);
          setError(err.message || 'Something went wrong.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadInitialOrders();

    return () => controller.abort();
  }, []);

  // Fetch statistics when the component loads.
  useEffect(() => {
    async function loadStatistics() {
      await fetchStatistics();
    }

    loadStatistics();
  }, [fetchStatistics]);

  // Refresh orders.
  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const response = await fetch(API_URL, {
        credentials: 'include',
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to fetch orders.');
      }

      const fetchedOrders = Array.isArray(data.data)
        ? data.data
        : Array.isArray(data.orders)
          ? data.orders
          : Array.isArray(data)
            ? data
            : [];

      setOrders(fetchedOrders);
    } catch (err) {
      console.error('Fetch orders error:', err);
      setError(err.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleRefresh = useCallback(() => {
    fetchOrders();
    fetchStatistics();
  }, [fetchOrders, fetchStatistics]);

  // Search and filter.
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const searchValue = search.toLowerCase().trim();

      const customerName = order.customer?.fullName || '';
      const customerEmail = order.customer?.email || '';
      const customerPhone = order.customer?.phone || '';
      const customerAddress = order.customer?.address || '';
      const customerCity = order.customer?.city || '';
      const orderNumber = order.orderNumber || '';

      const matchesSearch =
        !searchValue ||
        orderNumber.toLowerCase().includes(searchValue) ||
        customerName.toLowerCase().includes(searchValue) ||
        customerEmail.toLowerCase().includes(searchValue) ||
        customerPhone.toLowerCase().includes(searchValue) ||
        customerAddress.toLowerCase().includes(searchValue) ||
        customerCity.toLowerCase().includes(searchValue);

      const matchesStatus =
        statusFilter === 'All' || order.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, search, statusFilter]);

  // Update order status.
  async function handleStatusChange(orderId, newStatus) {
    try {
      setUpdatingOrders((current) => [...current, orderId]);

      const response = await fetch(`${API_URL}/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Unable to update order.');
      }

      const updatedOrder =
        data.data?.order ||
        data.data ||
        data.order ||
        data;

      setOrders((currentOrders) =>
        currentOrders.map((order) =>
          order._id === orderId
            ? {
                ...order,
                ...(updatedOrder._id === orderId ? updatedOrder : {}),
                status: newStatus,
              }
            : order
        )
      );

      setSelectedOrder((current) =>
        current?._id === orderId
          ? { ...current, status: newStatus }
          : current
      );

      await fetchStatistics();
      toast.success('Order status updated successfully.');
    } catch (err) {
      console.error('Update order error:', err);
      toast.error(err.message || 'Unable to update order status.');
    } finally {
      setUpdatingOrders((current) =>
        current.filter((id) => id !== orderId)
      );
    }
  }

  function formatDate(date) {
    if (!date) return 'Date unavailable';

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Date unavailable';
    }

    return parsedDate.toLocaleString('en-PK', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  }

  function formatPrice(price) {
    const amount = Number(
      String(price ?? 0).replace(/[^0-9.-]/g, '')
    );

    return `$${(Number.isFinite(amount) ? amount : 0).toFixed(2)}`;
  }

  function getStatusClass(status) {
    return (status || 'pending').toLowerCase().replace(/\s+/g, '-');
  }

  // Close details modal with Escape.
  useEffect(() => {
    if (!selectedOrder) return;

    function handleEscape(event) {
      if (event.key === 'Escape') {
        setSelectedOrder(null);
      }
    }

    window.addEventListener('keydown', handleEscape);

    return () => {
      window.removeEventListener('keydown', handleEscape);
    };
  }, [selectedOrder]);

  return (
    <section className="admin-orders-section" id="admin-orders">

      {/* Page heading */}
      <div className="orders-page-heading">
        <div className="orders-heading-copy">
          <span className="orders-eyebrow">
            RESTAURANT MANAGEMENT
          </span>

          <h2>Order Management</h2>

          <p className="orders-description">
            Track customer orders and manage their delivery progress.
          </p>
        </div>

        <button
          className="orders-refresh-button"
          type="button"
          onClick={handleRefresh}
          disabled={loading}
        >
          <RefreshCw
            size={16}
            className={loading ? 'orders-refresh-spinning' : ''}
          />
          {loading ? 'Loading...' : 'Refresh Orders'}
        </button>
      </div>

      {/* Statistics */}
      <div className="orders-stats-grid">
        <article className="order-stat-card total-stat">
          <div className="order-stat-top">
            <span className="order-stat-label">Total Orders</span>
            <span className="order-stat-icon total-stat-icon">
              <Package size={19} />
            </span>
          </div>
          <strong>
            {statistics
              ? statistics.totalOrders
              : statisticsLoading
                ? '…'
                : '—'}
          </strong>
          <span className="order-stat-note">All customer orders</span>
        </article>

        <article className="order-stat-card pending-stat">
          <div className="order-stat-top">
            <span className="order-stat-label">Pending Orders</span>
            <span className="order-stat-icon pending-stat-icon">
              <Clock3 size={19} />
            </span>
          </div>
          <strong>
            {statistics
              ? statistics.pendingOrders
              : statisticsLoading
                ? '…'
                : '—'}
          </strong>
          <span className="order-stat-note">Awaiting confirmation</span>
        </article>

        <article className="order-stat-card completed-stat">
          <div className="order-stat-top">
            <span className="order-stat-label">Completed Orders</span>
            <span className="order-stat-icon completed-stat-icon">
              <CheckCircle2 size={19} />
            </span>
          </div>
          <strong>
            {statistics
              ? statistics.completedOrders
              : statisticsLoading
                ? '…'
                : '—'}
          </strong>
          <span className="order-stat-note">Successfully delivered</span>
        </article>

        <article className="order-stat-card cancelled-stat">
          <div className="order-stat-top">
            <span className="order-stat-label">Cancelled Orders</span>
            <span className="order-stat-icon cancelled-stat-icon">
              <XCircle size={19} />
            </span>
          </div>
          <strong>
            {statistics
              ? statistics.cancelledOrders
              : statisticsLoading
                ? '…'
                : '—'}
          </strong>
          <span className="order-stat-note">Cancelled orders</span>
        </article>
      </div>
      {statisticsError && (
        <p role="alert">
          Unable to load order statistics: {statisticsError}
        </p>
      )}

      {/* Orders panel */}
      <div className="orders-content-panel">
        <div className="orders-panel-heading">
          <div>
            <span className="orders-panel-kicker">ORDER OVERVIEW</span>
            <h3>Customer Orders</h3>
            <p>Open an order to view its complete information.</p>
          </div>

          <span className="orders-count">
            {filteredOrders.length}{' '}
            {filteredOrders.length === 1 ? 'Order' : 'Orders'}
          </span>
        </div>

        {/* Search and filter */}
        <div className="orders-toolbar">
          <label
            className="orders-search-wrap"
            htmlFor="admin-orders-search"
          >
            <Search size={18} />

            <input
              id="admin-orders-search"
              type="search"
              className="orders-search"
              placeholder="Search order, customer, email or phone..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>

          <label
            className="orders-filter-wrap"
            htmlFor="admin-orders-filter"
          >
            <SlidersHorizontal size={17} />

            <select
              id="admin-orders-filter"
              className="orders-filter"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="All">All Statuses</option>

              {orderStatuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Loading */}
        {loading && (
          <div className="orders-message">
            <span className="orders-message-icon">
              <RefreshCw size={22} className="orders-refresh-spinning" />
            </span>
            <h3>Loading orders</h3>
            <p>Please wait while we retrieve customer orders.</p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="orders-message orders-error">
            <span className="orders-message-icon">
              <XCircle size={23} />
            </span>
            <h3>Unable to load orders</h3>
            <p>{error}</p>
            <button type="button" onClick={fetchOrders}>
              Try Again
            </button>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && filteredOrders.length === 0 && (
          <div className="orders-message">
            <span className="orders-message-icon">
              <ShoppingBag size={24} />
            </span>
            <h3>No orders found</h3>
            <p>
              {orders.length === 0
                ? 'Customer orders will appear here when they place an order.'
                : 'Try changing your search or status filter.'}
            </p>
          </div>
        )}

        {/* Compact order cards */}
        {!loading && !error && filteredOrders.length > 0 && (
          <div className="orders-list">
            {filteredOrders.map((order) => (
              <article className="admin-order-card" key={order._id}>

                <div className="admin-order-header">
                  <div className="order-heading-main">
                    <span className="order-number-label">ORDER NUMBER</span>
                    <h3>{order.orderNumber || 'Order'}</h3>
                  </div>

                  <span
                    className={`order-status-badge ${getStatusClass(order.status)}`}
                  >
                    {order.status || 'Pending'}
                  </span>
                </div>

                <div className="order-card-body">
                  <div className="order-card-customer">
                    <span className="order-card-avatar">
                      <UserRound size={19} />
                    </span>

                    <div>
                      <span className="order-card-label">CUSTOMER</span>
                      <strong>
                        {order.customer?.fullName || 'Unknown Customer'}
                      </strong>
                    </div>
                  </div>

                  <div className="order-card-meta">
                    <div>
                      <CalendarDays size={14} />
                      <span>{formatDate(order.createdAt)}</span>
                    </div>

                    <div>
                      <ShoppingBag size={14} />
                      <span>
                        {order.items?.length || 0}{' '}
                        {(order.items?.length || 0) === 1 ? 'item' : 'items'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="order-card-footer">
                  <div className="order-card-total">
                    <span>TOTAL AMOUNT</span>
                    <strong>{formatPrice(order.total)}</strong>
                  </div>

                  <button
                    type="button"
                    className="order-view-button"
                    onClick={() => setSelectedOrder(order)}
                  >
                    <Eye size={15} />
                    View Details
                  </button>
                </div>

              </article>
            ))}
          </div>
        )}
      </div>

      {/* Complete order details modal */}
      {selectedOrder && (
        <div
          className="order-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedOrder(null);
            }
          }}
        >
          <section
            className="order-details-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-modal-title"
          >
            <div className="order-modal-header">
              <div>
                <span className="orders-eyebrow">ORDER DETAILS</span>
                <h3 id="order-modal-title">
                  {selectedOrder.orderNumber || 'Customer Order'}
                </h3>
                <span className="order-modal-date">
                  <CalendarDays size={14} />
                  {formatDate(selectedOrder.createdAt)}
                </span>
              </div>

              <button
                type="button"
                className="order-modal-close"
                aria-label="Close order details"
                onClick={() => setSelectedOrder(null)}
              >
                <X size={19} />
              </button>
            </div>

            <div className="order-modal-content">

              <div className="order-modal-section">
                <h4><UserRound size={16} /> Customer Information</h4>

                <div className="order-modal-info-grid">
                  <div>
                    <span>Customer Name</span>
                    <strong>{selectedOrder.customer?.fullName || 'Unknown'}</strong>
                  </div>

                  <div>
                    <span>Email Address</span>
                    <strong><Mail size={13} /> {selectedOrder.customer?.email || 'No email'}</strong>
                  </div>

                  <div>
                    <span>Phone Number</span>
                    <strong><Phone size={13} /> {selectedOrder.customer?.phone || 'No phone'}</strong>
                  </div>
                </div>
              </div>

              <div className="order-modal-section">
                <h4><MapPin size={16} /> Delivery Address</h4>

                <div className="order-modal-address">
                  <strong>{selectedOrder.customer?.city || 'City not provided'}</strong>
                  <p>{selectedOrder.customer?.address || 'No address provided'}</p>
                </div>
              </div>

              <div className="order-modal-section">
                <h4><ShoppingBag size={16} /> Ordered Items</h4>

                <div className="order-modal-items">
                  {selectedOrder.items?.length > 0 ? (
                    selectedOrder.items.map((item, index) => {
                      const quantity = Number(item.quantity) || 0;
                      const itemPrice = Number(
                        String(item.price ?? 0).replace(/[^0-9.-]/g, '')
                      ) || 0;

                      return (
                        <div
                          className="order-modal-item"
                          key={`${selectedOrder._id}-${index}`}
                        >
                          <div>
                            <strong>{item.name || 'Food item'}</strong>
                            <span>Quantity: {quantity} × {formatPrice(itemPrice)}</span>
                          </div>

                          <strong>{formatPrice(itemPrice * quantity)}</strong>
                        </div>
                      );
                    })
                  ) : (
                    <p className="order-modal-muted">No items found.</p>
                  )}
                </div>
              </div>

              <div className="order-modal-section">
                <h4><CreditCard size={16} /> Payment Information</h4>

                <div className="order-modal-payment">
                  <div>
                    <span>Payment Method</span>
                    <strong>{selectedOrder.paymentMethod || 'N/A'}</strong>
                  </div>

                  <div>
                    <span>Payment Status</span>
                    <strong>{selectedOrder.paymentStatus || 'Unpaid'}</strong>
                  </div>

                  <div className="order-modal-grand-total">
                    <span>Total Amount</span>
                    <strong>{formatPrice(selectedOrder.total)}</strong>
                  </div>
                </div>
              </div>

              {selectedOrder.customer?.notes && (
                <div className="order-modal-section">
                  <h4>Customer Note</h4>
                  <div className="order-modal-address">
                    {selectedOrder.customer.notes}
                  </div>
                </div>
              )}

              <div className="order-modal-status">
                <div>
                  <label htmlFor={`modal-status-${selectedOrder._id}`}>
                    Update Order Status
                  </label>

                  <span
                    className={`order-status-badge ${getStatusClass(selectedOrder.status)}`}
                  >
                    {selectedOrder.status || 'Pending'}
                  </span>
                </div>

                <div className="order-status-select-wrap">
                  {selectedOrder.status === 'Preparing' ? (
                    <ChefHat size={16} />
                  ) : selectedOrder.status === 'Dispatched' ? (
                    <Truck size={16} />
                  ) : (
                    <SlidersHorizontal size={16} />
                  )}

                  <select
                    id={`modal-status-${selectedOrder._id}`}
                    value={selectedOrder.status || 'Pending'}
                    disabled={updatingOrders.includes(selectedOrder._id)}
                    onChange={(event) =>
                      handleStatusChange(
                        selectedOrder._id,
                        event.target.value
                      )
                    }
                  >
                    {orderStatuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                {updatingOrders.includes(selectedOrder._id) && (
                  <span className="order-updating">Updating order...</span>
                )}
              </div>

            </div>
          </section>
        </div>
      )}

    </section>
  );
}

export default AdminOrders;
