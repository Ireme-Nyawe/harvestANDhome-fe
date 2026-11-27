"use client";

import { FormEvent, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { marketplaceService } from "@/services/marketplace.service";
import { adminService } from "@/services/admin.service";
import { sellerService } from "@/services/seller.service";
import { ProductManagement } from "@/components/features/product-management";
import { CartCheckout } from "@/components/features/cart-checkout";
import { CategoryManagement } from "@/components/features/category-management";
import { MarketplaceBrowser } from "@/components/features/marketplace-browser";
import { DashboardBarChart, monthlyOrderCounts, monthlyOrderTotals, monthlySales, orderStatusCounts } from "@/components/features/dashboard-analytics";
import { useCart } from "@/context/cart-context";
import { useAuth } from "@/hooks/use-auth";
import type { Category, Delivery, Harvest, Order, Product, SalesSummary } from "@/types/marketplace";
import type { RegistrationInput, UserProfile } from "@/types/auth";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { UserPasswordResetButton } from "@/components/features/password-management";
import { formatCurrency } from "@/lib/currency";

type LoadState = "loading" | "ready" | "error";

export function AdminPortal({ section }: { section: string }) {
  const [pending, setPending] = useState<UserProfile[]>([]);
  const [buyers, setBuyers] = useState<UserProfile[]>([]);
  const [sellers, setSellers] = useState<Array<UserProfile & { deliverers: UserProfile[] }>>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [state, setState] = useState<LoadState>("loading");
  const [message, setMessage] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [productState, setProductState] = useState<LoadState>("loading");
  const [productError, setProductError] = useState("");
  const [categoryError, setCategoryError] = useState("");

  async function load() {
    setState("loading");
    try {
      const [pendingUsers, users, orderList] = await Promise.all([
        adminService.pendingSellers(),
        adminService.usersByRole(),
        marketplaceService.allOrders({ ordering: "-date" }),
      ]);
      setPending(pendingUsers);
      setBuyers(users.buyers);
      setSellers(users.sellers);
      setOrders(orderList);
      setState("ready");
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Admin data could not be loaded.");
      setState("error");
    }
  }

  useEffect(() => {
    let cancelled = false;
    Promise.all([adminService.pendingSellers(), adminService.usersByRole(), marketplaceService.allOrders({ ordering: "-date" })])
      .then(([pendingUsers, users, orderList]) => {
        if (cancelled) return;
        setPending(pendingUsers);
        setBuyers(users.buyers);
        setSellers(users.sellers);
        setOrders(orderList);
        setState("ready");
      })
      .catch((cause) => {
        if (!cancelled) {
          setMessage(cause instanceof Error ? cause.message : "Admin data could not be loaded.");
          setState("error");
        }
      });
    return () => { cancelled = true; };
  }, []);

  async function loadProducts() {
    setProductState("loading");
    setProductError("");
    try {
      const productList = await marketplaceService.allProducts({ ordering: "-created_at" });
      setProducts(productList);
      setProductState("ready");
    } catch (cause) {
      setProductError(cause instanceof Error ? cause.message : "Product management is unavailable.");
      setProductState("error");
    }
  }

  useEffect(() => {
    let cancelled = false;
    marketplaceService.allProducts({ ordering: "-created_at" })
      .then((productList) => {
        if (cancelled) return;
        setProducts(productList);
        setProductState("ready");
      })
      .catch((cause) => {
        if (!cancelled) {
          setProductError(cause instanceof Error ? cause.message : "Product management is unavailable.");
          setProductState("error");
        }
      });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;
    marketplaceService.allCategories()
      .then((categoryList) => {
        if (!cancelled) setCategories(categoryList);
      })
      .catch((cause) => {
        if (!cancelled) setCategoryError(cause instanceof Error ? cause.message : "Categories could not be loaded.");
      });
    return () => { cancelled = true; };
  }, []);

  async function approve(id: string) {
    try {
      await adminService.approveSeller(id);
      setMessage("Seller approved.");
      await load();
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Seller approval failed.");
    }
  }

  async function toggle(id: string) {
    try {
      await adminService.toggleSellerStatus(id);
      setMessage("Seller status updated.");
      await load();
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Seller status could not be changed.");
    }
  }

  return (
    <section className="role-dashboard">
      <DashboardHeading eyebrow="Administration" title={sectionTitle("admin", section)} />
      {state === "loading" && <LoadingSpinner label="Loading users" />}
      {state === "error" && <p className="dashboard-status dashboard-error" role="alert">{message}</p>}
      {message && state === "ready" && <ActionMessage message={message} />}
      {state === "ready" && (
        <>
          {section === "overview" && (
            <>
              <div className="dashboard-stat-grid">
                <DashboardStat label="Buyers" value={buyers.length} />
                <DashboardStat label="Sellers" value={sellers.length} />
                <DashboardStat label="Pending sellers" value={pending.length} />
                <DashboardStat label="Products" value={products.length} />
                <DashboardStat label="Orders" value={orders.length} />
              </div>
              <DashboardBarChart title="Order activity" description="Marketplace orders over the last six months" points={monthlyOrderCounts(orders)} />
              <DashboardBarChart title="Order status" description="Current orders by workflow status" points={orderStatusCounts(orders)} />
            </>
          )}
          {section === "products" && <DashboardPanel title="Product management">
            {productState === "loading" && <LoadingSpinner label="Loading products" />}
            {productState === "error" && <p className="dashboard-status dashboard-error" role="alert">{productError}</p>}
            {productState === "ready" && <ProductManagement products={products} categories={categories} sellers={sellers} onRefresh={loadProducts} />}
          </DashboardPanel>}
          {section === "categories" && <DashboardPanel title="Product categories">
            {categoryError && <p className="dashboard-status dashboard-error" role="alert">{categoryError}</p>}
            {!categoryError && <CategoryManagement categories={categories} onRefresh={async () => {
              const nextCategories = await marketplaceService.allCategories();
              setCategories(nextCategories);
            }} />}
          </DashboardPanel>}
          {section === "buyers" && <DashboardPanel title="Buyers">
            {buyers.length ? buyers.map((user) => <PersonRow user={user} resetPasswordAs="admin" key={user.id} />) : <EmptyState text="No buyers found." />}
          </DashboardPanel>}
          {section === "sellers" && <>
            <DashboardPanel title="Pending seller approvals">
              {pending.length ? pending.map((user) => (
                <div className="dashboard-row" key={user.id}>
                  <PersonLabel user={user} />
                  <Button type="button" onClick={() => void approve(user.id!)}>Approve</Button>
                </div>
              )) : <EmptyState text="No sellers are waiting for approval." />}
            </DashboardPanel>
            <DashboardPanel title="Sellers">
            {sellers.map((user) => (
              <div className="dashboard-row" key={user.id}>
                <PersonLabel user={user} />
                <div className="dashboard-row-actions">
                  {user.deliverers.length ? (
                    <span className="admin-deliverer-list">
                      {user.deliverers.map((deliverer) => `${[deliverer.first_name, deliverer.last_name].filter(Boolean).join(" ") || deliverer.email} · ${deliverer.email}`).join(", ")}
                    </span>
                  ) : <span>No deliverers</span>}
                  {user.id && (
                    <UserPasswordResetButton
                      userId={user.id}
                      userLabel={[user.first_name, user.last_name].filter(Boolean).join(" ") || user.email}
                      scope="admin"
                    />
                  )}
                  <Button type="button" className="button-outline" onClick={() => void toggle(user.id!)}>Toggle status</Button>
                </div>
              </div>
            ))}
            </DashboardPanel>
          </>}
        </>
      )}
    </section>
  );
}

export function SellerPortal({ section }: { section: string }) {
  const { profile } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [harvests, setHarvests] = useState<Harvest[]>([]);
  const [deliverers, setDeliverers] = useState<UserProfile[]>([]);
  const [summary, setSummary] = useState<SalesSummary | null>(null);
  const [message, setMessage] = useState("");
  const [state, setState] = useState<LoadState>("loading");
  const [salesProduct, setSalesProduct] = useState("");

  async function load() {
    setState("loading");
    try {
      const [productList, categoryList, orderList, harvestList, delivererUsers, sales] = await Promise.all([
        marketplaceService.allProducts({ ordering: "-created_at" }),
        marketplaceService.allCategories(),
        marketplaceService.allOrders({ seller: profile?.id, ordering: "-date" }),
        marketplaceService.allHarvests({ ordering: "-date" }),
        sellerService.listDeliverers(),
        marketplaceService.salesSummary(),
      ]);
      setProducts(productList);
      setCategories(categoryList);
      setOrders(orderList);
      setHarvests(harvestList);
      setDeliverers(delivererUsers);
      setSummary(sales);
      setState("ready");
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Seller data could not be loaded.");
      setState("error");
    }
  }

  useEffect(() => {
    if (["shop", "cart", "purchases"].includes(section)) return;
    let cancelled = false;
    Promise.all([
      marketplaceService.allProducts({ ordering: "-created_at" }),
      marketplaceService.allCategories(),
      marketplaceService.allOrders({ seller: profile?.id, ordering: "-date" }),
      marketplaceService.allHarvests({ ordering: "-date" }),
      sellerService.listDeliverers(),
      marketplaceService.salesSummary(),
    ])
      .then(([productList, categoryList, orderList, harvestList, delivererUsers, sales]) => {
        if (cancelled) return;
        setProducts(productList);
        setCategories(categoryList);
        setOrders(orderList);
        setHarvests(harvestList);
        setDeliverers(delivererUsers);
        setSummary(sales);
        setState("ready");
      })
      .catch((cause) => {
        if (!cancelled) {
          setMessage(cause instanceof Error ? cause.message : "Seller data could not be loaded.");
          setState("error");
        }
      });
    return () => { cancelled = true; };
  }, [profile?.id, section]);

  async function addHarvest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    try {
      await marketplaceService.createHarvest({
        product: String(form.get("product")),
        quantity: Number(form.get("quantity")),
      });
      setMessage("Harvest added.");
      formElement.reset();
      await load();
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Harvest could not be saved.");
    }
  }

  async function addDeliverer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const input: Omit<RegistrationInput, "role"> = {
      first_name: String(form.get("first_name")),
      last_name: String(form.get("last_name")),
      phone: String(form.get("phone")),
      email: String(form.get("email")),
      password: String(form.get("password")),
    };
    try {
      await sellerService.createDeliverer(input);
      setMessage("Deliverer created.");
      formElement.reset();
      await load();
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Deliverer could not be created.");
    }
  }

  async function acceptOrder(id: string) {
    try {
      await marketplaceService.acceptOrder(id);
      setMessage("Order accepted.");
      await load();
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Order could not be accepted.");
    }
  }

  async function rejectOrder(id: string) {
    try {
      await marketplaceService.rejectOrder(id);
      setMessage("Order rejected.");
      await load();
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Order could not be rejected.");
    }
  }

  async function assignOrder(id: string, deliverer: string) {
    try {
      await marketplaceService.assignOrder(id, deliverer);
      setMessage("Order assigned.");
      await load();
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Order could not be assigned.");
    }
  }

  if (["shop", "cart", "purchases"].includes(section)) return <BuyerPortal section={section} />;

  return (
    <section className="role-dashboard">
      <DashboardHeading eyebrow="Seller tools" title={sectionTitle("seller", section)} />
      {state === "loading" && <LoadingSpinner label="Loading your marketplace" />}
      {state === "error" && <p className="dashboard-status dashboard-error" role="alert">{message}</p>}
      {message && state === "ready" && <ActionMessage message={message} />}
      {state === "ready" && (
        <>
          {section === "overview" && <>
            <div className="dashboard-stat-grid">
              <DashboardStat label="Products" value={products.length} />
              <DashboardStat label="Orders" value={orders.length} />
              <DashboardStat label="Completed sales" value={summary?.completed_orders ?? 0} />
              <DashboardStat label="Total sales" value={formatCurrency(summary?.total_sales ?? 0)} />
              <DashboardStat label="Deliverers" value={deliverers.length} />
            </div>
            <DashboardBarChart title="Sales over time" description="Completed-order revenue for the last six months" points={monthlySales(orders)} currency />
          </>}
          {section === "sales" && <DashboardPanel title="Sales summary">
            <div className="dashboard-sales-filter">
              <label>Product
                <select value={salesProduct} onChange={(event) => setSalesProduct(event.target.value)}>
                  <option value="">All products</option>
                  {products.map((product) => <option value={product.id} key={product.id}>{product.name}</option>)}
                </select>
              </label>
            </div>
            <div className="dashboard-stat-grid dashboard-sales-summary">
              <DashboardStat label="Completed orders" value={summary?.completed_orders ?? 0} />
              <DashboardStat label="Total sales" value={formatCurrency(summary?.total_sales ?? 0)} />
              {salesProduct && <DashboardStat label="Product sales (6 months)" value={formatCurrency(monthlySales(orders, salesProduct).reduce((sum, item) => sum + item.value, 0))} />}
            </div>
            <DashboardBarChart title="Completed sales by month" description="Last six months" points={monthlySales(orders, salesProduct)} currency />
          </DashboardPanel>}
          {section === "products" && <DashboardPanel title="Product management">
            <ProductManagement products={products} categories={categories} onRefresh={load} />
          </DashboardPanel>}

          {section === "harvests" && <>
          <DashboardPanel title="Record a harvest">
              <form className="dashboard-form" onSubmit={(event) => void addHarvest(event)}>
                <label>Product
                  <select name="product" required>
                    <option value="">Choose product</option>
                    {products.map((product) => <option value={product.id} key={product.id}>{product.name}</option>)}
                  </select>
                </label>
                <label>Quantity<Input name="quantity" type="number" min="1" required /></label>
                <Button type="submit">Add harvest</Button>
              </form>
          </DashboardPanel>
          <DashboardPanel title="Harvest history">
            {harvests.length ? harvests.map((harvest) => (
              <div className="dashboard-row" key={harvest.id}>
                <div><strong>{products.find((product) => product.id === harvest.product)?.name ?? "Produce"}</strong><p>{harvest.quantity} units · {harvest.date}</p></div>
              </div>
            )) : <EmptyState text="No harvests have been recorded yet." />}
          </DashboardPanel>
          </>}
          {section === "deliverers" && <DashboardPanel title="Deliverers">
            {deliverers.length ? deliverers.map((deliverer) => (
              <PersonRow user={deliverer} resetPasswordAs="deliverer" key={deliverer.id} />
            )) : <EmptyState text="No deliverers added yet." />}
              <form className="dashboard-form" onSubmit={(event) => void addDeliverer(event)}>
                <label>First name<Input name="first_name" required /></label>
                <label>Last name<Input name="last_name" required /></label>
                <label>Phone<Input name="phone" required /></label>
                <label>Email<Input name="email" type="email" required /></label>
                <label>Password<Input name="password" type="password" minLength={8} required /></label>
                <Button type="submit">Create deliverer</Button>
              </form>
          </DashboardPanel>}

          {section === "orders" && <DashboardPanel title="Orders">
            {orders.length ? orders.map((order) => (
              <div className="dashboard-row" key={order.id}>
                <div>
                  <strong>Order #{order.id.slice(0, 8)}</strong>
                  <p>{order.status} · {formatCurrency(order.total_amount)}</p>
                  <details className="seller-order-details">
                    <summary>Items and delivery details</summary>
                    <ul>
                      {order.cart_items.map((item) => (
                        <li key={item.id}>
                          {item.product_name} × {item.quantity} <span>{formatCurrency(item.subtotal)}</span>
                        </li>
                      ))}
                    </ul>
                    <p>Deliver to: {order.address}{order.phone ? ` · ${order.phone}` : ""}</p>
                  </details>
                </div>
                {order.status === "PENDING" && (
                  <div className="dashboard-row-actions">
                    <Button type="button" onClick={() => void acceptOrder(order.id)}>Accept</Button>
                    <Button type="button" className="button-outline" onClick={() => void rejectOrder(order.id)}>Reject</Button>
                  </div>
                )}
                {order.status === "ACCEPTED" && (
                  <label className="dashboard-inline-select">
                    Deliverer
                    <select
                      defaultValue=""
                      onChange={(event) => {
                        if (event.target.value) void assignOrder(order.id, event.target.value);
                      }}
                    >
                      <option value="">Assign deliverer</option>
                      {deliverers.map((deliverer) => (
                        <option value={deliverer.id} key={deliverer.id}>
                          {deliverer.first_name} {deliverer.last_name}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
            )) : <EmptyState text="No orders yet." />}
          </DashboardPanel>}
        </>
      )}
    </section>
  );
}

export function BuyerPortal({ section }: { section: string }) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [state, setState] = useState<LoadState>("loading");
  const [message, setMessage] = useState("");
  const cart = useCart();
  const { profile } = useAuth();

  async function load() {
    setState("loading");
    try {
      const orderList = await marketplaceService.allOrders({ buyer: profile?.id, ordering: "-date" });
      setOrders(orderList);
      setState("ready");
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Buyer data could not be loaded.");
      setState("error");
    }
  }

  useEffect(() => {
    if (section === "browse" || section === "shop" || section === "cart") {
      return;
    }
    let cancelled = false;
    marketplaceService.allOrders({ buyer: profile?.id, ordering: "-date" })
      .then((orderList) => {
        if (cancelled) return;
        setOrders(orderList);
        setState("ready");
      })
      .catch((cause) => {
        if (!cancelled) {
          setMessage(cause instanceof Error ? cause.message : "Buyer data could not be loaded.");
          setState("error");
        }
      });
    return () => { cancelled = true; };
  }, [profile?.id, section]);

  async function confirm(id: string) {
    try {
      await marketplaceService.confirmReceipt(id);
      setMessage("Receipt confirmed.");
      await load();
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Receipt could not be confirmed.");
    }
  }

  if (section === "browse" || section === "shop") {
    return (
      <section className="role-dashboard">
        <DashboardHeading eyebrow="Marketplace" title="Browse fresh produce" />
        <MarketplaceBrowser />
      </section>
    );
  }

  return (
    <section className="role-dashboard">
      <DashboardHeading eyebrow="Buyer tools" title={sectionTitle("buyer", section)} />
      {state === "loading" && section !== "cart" && <LoadingSpinner label="Loading your orders" />}
      {state === "error" && <p className="dashboard-status dashboard-error" role="alert">{message}</p>}
      {message && state === "ready" && <ActionMessage message={message} />}
      {(state === "ready" || section === "cart") && (
        <>
          {section === "overview" && <>
            <div className="dashboard-stat-grid">
              <DashboardStat label="Orders placed" value={orders.length} />
              <DashboardStat label="Completed orders" value={orders.filter((order) => order.status === "COMPLETED").length} />
              <DashboardStat label="In cart" value={cart.lines.reduce((sum, line) => sum + line.quantity, 0)} />
              <DashboardStat label="Cart total" value={formatCurrency(cart.total)} />
            </div>
            <DashboardBarChart title="Your order spend" description="Order totals over the last six months" points={monthlyOrderTotals(orders)} currency />
          </>}
          {section === "cart" && <DashboardPanel title="Your cart">
            <CartCheckout onOrderPlaced={load} />
          </DashboardPanel>}
          {(section === "orders" || section === "purchases") && <DashboardPanel title="Order history">
            {orders.length ? orders.map((order) => (
              <article className="buyer-order" key={order.id}>
                <div className="dashboard-row">
                  <div>
                    <strong>Order #{order.id.slice(0, 8)}</strong>
                    <p>{new Date(order.date).toLocaleDateString()} · {order.status} · {formatCurrency(order.total_amount)}</p>
                  </div>
                  {order.status === "ASSIGNED" && order.deliverer_confirmed && !order.buyer_confirmed && (
                    <Button type="button" onClick={() => void confirm(order.id)}>Confirm receipt</Button>
                  )}
                </div>
                <details className="buyer-order-details">
                  <summary>View order details</summary>
                  <div className="buyer-order-detail-content">
                    <h3>Items</h3>
                    {order.cart_items.map((item) => (
                      <div className="buyer-order-item" key={item.id}>
                        <span>{item.product_name} <small>× {item.quantity}</small></span>
                        <strong>{formatCurrency(item.subtotal)}</strong>
                      </div>
                    ))}
                    <p className="buyer-order-address">Delivery address: {order.address}</p>
                    {order.deliverer && (
                      <div className="buyer-deliverer-contact">
                        <h3>Your delivery contact</h3>
                        <strong>{order.deliverer.first_name} {order.deliverer.last_name}</strong>
                        <a href={`mailto:${order.deliverer.email}`}>{order.deliverer.email}</a>
                        <a href={`tel:${order.deliverer.phone}`}>{order.deliverer.phone}</a>
                      </div>
                    )}
                  </div>
                </details>
              </article>
            )) : <EmptyState text="You have not placed any orders yet." />}
          </DashboardPanel>}
        </>
      )}
    </section>
  );
}

export function DelivererPortal({ section }: { section: string }) {
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [state, setState] = useState<LoadState>("loading");
  const [message, setMessage] = useState("");

  async function load() {
    setState("loading");
    try {
      const [deliveryList, orderList] = await Promise.all([
        marketplaceService.allDeliveries({ ordering: "-assigned_time" }),
        marketplaceService.allOrders({ ordering: "-date" }),
      ]);
      setDeliveries(deliveryList);
      setOrders(orderList);
      setState("ready");
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Deliveries could not be loaded.");
      setState("error");
    }
  }

  useEffect(() => {
    if (["shop", "cart", "purchases"].includes(section)) return;
    let cancelled = false;
    Promise.all([
      marketplaceService.allDeliveries({ ordering: "-assigned_time" }),
      marketplaceService.allOrders({ ordering: "-date" }),
    ])
      .then(([deliveryList, orderList]) => {
        if (cancelled) return;
        setDeliveries(deliveryList);
        setOrders(orderList);
        setState("ready");
      })
      .catch((cause) => {
        if (!cancelled) {
          setMessage(cause instanceof Error ? cause.message : "Deliveries could not be loaded.");
          setState("error");
        }
      });
    return () => { cancelled = true; };
  }, [section]);

  async function update(id: string, action: "on_way" | "delivered" | "reject") {
    try {
      if (action === "on_way") await marketplaceService.markOnWay(id);
      if (action === "delivered") await marketplaceService.markDelivered(id);
      if (action === "reject") await marketplaceService.rejectDelivery(id);
      setMessage("Delivery status updated.");
      await load();
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : "Delivery status could not be updated.");
    }
  }

  if (["shop", "cart", "purchases"].includes(section)) return <BuyerPortal section={section} />;

  return (
    <section className="role-dashboard">
      <DashboardHeading eyebrow="Deliverer tools" title={sectionTitle("deliverer", section)} />
      {state === "loading" && <LoadingSpinner label="Loading deliveries" />}
      {state === "error" && <p className="dashboard-status dashboard-error" role="alert">{message}</p>}
      {message && state === "ready" && <ActionMessage message={message} />}
      {state === "ready" && (
        <>
        {section === "overview" && <>
          <div className="dashboard-stat-grid">
            <DashboardStat label="Assigned" value={deliveries.filter((delivery) => delivery.status === "ASSIGNED").length} />
            <DashboardStat label="On the way" value={deliveries.filter((delivery) => delivery.status === "ON_WAY").length} />
            <DashboardStat label="Delivered" value={deliveries.filter((delivery) => delivery.status === "DELIVERED").length} />
            <DashboardStat label="Rejected" value={deliveries.filter((delivery) => delivery.status === "REJECTED").length} />
          </div>
          <DashboardBarChart
            title="Delivery status"
            description="Your assigned deliveries by current status"
            points={(["ASSIGNED", "ON_WAY", "DELIVERED", "REJECTED"] as const).map((status) => ({
              label: status.replace("_", " ").toLowerCase().replace(/^\w/, (letter) => letter.toUpperCase()),
              value: deliveries.filter((delivery) => delivery.status === status).length,
            }))}
          />
        </>}
        {section === "deliveries" && <DashboardPanel title="Assigned deliveries">
          {deliveries.length ? deliveries.map((delivery) => {
            const order = orders.find((item) => item.id === delivery.order);
            return (
            <div className="dashboard-row" key={delivery.id}>
              <div className="deliverer-order">
                <strong>Delivery #{delivery.id.slice(0, 8)}</strong>
                <p>{delivery.status} · {new Date(delivery.assigned_time).toLocaleString()}</p>
                {order ? (
                  <details className="seller-order-details">
                    <summary>Order details · {formatCurrency(order.total_amount)}</summary>
                    <ul>{order.cart_items.map((item) => <li key={item.id}>{item.product_name} × {item.quantity}</li>)}</ul>
                    <p>Delivery address: {order.address}</p>
                    {order.phone && <p>Buyer phone: <a href={`tel:${order.phone}`}>{order.phone}</a></p>}
                  </details>
                ) : <p>Order details are not available.</p>}
              </div>
              <div className="dashboard-row-actions">
                {delivery.status === "ASSIGNED" && <Button type="button" onClick={() => void update(delivery.id, "on_way")}>On the way</Button>}
                {delivery.status === "ON_WAY" && <Button type="button" onClick={() => void update(delivery.id, "delivered")}>Mark delivered</Button>}
                {(delivery.status === "ASSIGNED" || delivery.status === "ON_WAY") && (
                  <Button type="button" className="button-outline" onClick={() => void update(delivery.id, "reject")}>Reject</Button>
                )}
              </div>
            </div>
            );
          }) : <EmptyState text="No deliveries are assigned to you yet." />}
        </DashboardPanel>}
        </>
      )}
    </section>
  );
}

function DashboardHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <header className="dashboard-heading">
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
    </header>
  );
}

function sectionTitle(portal: "admin" | "seller" | "buyer" | "deliverer", section: string) {
  const titles: Record<typeof portal, Record<string, string>> = {
    admin: { overview: "Marketplace overview", products: "Product management", categories: "Product categories", sellers: "Seller management", buyers: "Buyer accounts" },
    seller: { overview: "Your farm overview", products: "Product management", harvests: "Harvest records", orders: "Customer orders", deliverers: "Deliverer management", sales: "Sales summary" },
    buyer: { overview: "Your shopping overview", browse: "Browse fresh produce", shop: "Browse fresh produce", cart: "Your cart", orders: "Order history", purchases: "Your purchases" },
    deliverer: { overview: "Delivery overview", deliveries: "Assigned deliveries", shop: "Browse fresh produce", cart: "Your cart", purchases: "Your purchases" },
  };
  return titles[portal][section] ?? "Dashboard";
}

function DashboardStat({ label, value }: { label: string; value: number | string }) {
  return <div className="dashboard-stat"><strong>{value}</strong><span>{label}</span></div>;
}

function DashboardPanel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="dashboard-panel">
      <h2>{title}</h2>
      <div className="dashboard-panel-content">{children}</div>
    </section>
  );
}

function PersonLabel({ user }: { user: UserProfile }) {
  return (
    <div>
      <strong>{[user.first_name, user.last_name].filter(Boolean).join(" ") || user.email}</strong>
      <p>{user.email} · {user.status || user.role}</p>
    </div>
  );
}

function PersonRow({ user, resetPasswordAs }: { user: UserProfile; resetPasswordAs?: "admin" | "deliverer" }) {
  const userLabel = [user.first_name, user.last_name].filter(Boolean).join(" ") || user.email;
  return (
    <div className="dashboard-row">
      <PersonLabel user={user} />
      <div className="dashboard-row-actions">
        <span>{user.status || user.role}</span>
        {resetPasswordAs && user.id && (
          <UserPasswordResetButton userId={user.id} userLabel={userLabel} scope={resetPasswordAs} />
        )}
      </div>
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return <p className="dashboard-empty">{text}</p>;
}

function ActionMessage({ message }: { message: string }) {
  const isError = /could not|failed|unavailable|no longer|changed|expired/i.test(message);
  return <p className={`dashboard-status${isError ? " dashboard-error" : ""}`} role={isError ? "alert" : "status"}>{message}</p>;
}
