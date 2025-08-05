import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import AdminLayout from "@/components/admin/admin-layout";
import ProductManagement from "@/components/admin/product-management";
import OrderManagement from "@/components/admin/order-management";
import SubmissionsManagement from "@/components/admin/submissions-management";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BarChart3, Package, ShoppingCart, DollarSign, Clock, TrendingUp } from "lucide-react";

export default function AdminDashboard() {
  const [activeSection, setActiveSection] = useState("dashboard");
  const [adminUser, setAdminUser] = useState<any>(null);

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    const user = localStorage.getItem("adminUser");
    
    if (!token || !user) {
      window.location.href = "/admin";
      return;
    }
    
    setAdminUser(JSON.parse(user));
  }, []);

  const { data: stats } = useQuery({
    queryKey: ["/api/admin/stats"],
    enabled: !!localStorage.getItem("adminToken"),
  });

  const { data: recentOrders = [] } = useQuery({
    queryKey: ["/api/admin/orders"],
    enabled: !!localStorage.getItem("adminToken"),
  });

  if (!adminUser) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-pulse">
          <div className="text-lg text-gray-600">Loading admin dashboard...</div>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (activeSection) {
      case "products":
        return <ProductManagement />;
      case "orders":
        return <OrderManagement />;
      case "submissions":
        return <SubmissionsManagement />;
      case "reports":
        return <ReportsSection stats={stats} />;
      default:
        return <DashboardOverview stats={stats} recentOrders={recentOrders.slice(0, 5)} />;
    }
  };

  return (
    <AdminLayout
      activeSection={activeSection}
      onSectionChange={setActiveSection}
      adminUser={adminUser}
    >
      {renderContent()}
    </AdminLayout>
  );
}

function DashboardOverview({ stats, recentOrders }: { stats: any; recentOrders: any[] }) {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard Overview</h1>
        <p className="text-gray-600">Welcome to your Kamkunji Ndogo admin panel</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Products</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats?.products?.totalProducts || 0}
                </p>
              </div>
              <Package className="w-8 h-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Orders</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats?.orders?.totalOrders || 0}
                </p>
              </div>
              <ShoppingCart className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Revenue</p>
                <p className="text-2xl font-bold text-gray-900">
                  KSh {stats?.orders?.revenue?.toLocaleString() || 0}
                </p>
              </div>
              <DollarSign className="w-8 h-8 text-accent" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pending Items</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats?.submissions?.pendingSubmissions || 0}
                </p>
              </div>
              <Clock className="w-8 h-8 text-secondary" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Recent Orders</CardTitle>
          </CardHeader>
          <CardContent>
            {recentOrders.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No recent orders</p>
            ) : (
              <div className="space-y-4">
                {recentOrders.map((order: any) => (
                  <div key={order.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{order.customerName}</p>
                      <p className="text-sm text-gray-600">Order #{order.orderNumber}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-gray-900">KSh {order.total}</p>
                      <Badge variant={order.status === "pending" ? "secondary" : "default"}>
                        {order.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Stats</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-700">Active Products</span>
                <div className="flex items-center gap-2">
                  <div className="w-24 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full"
                      style={{
                        width: `${Math.min(100, (stats?.products?.activeProducts / stats?.products?.totalProducts) * 100 || 0)}%`
                      }}
                    ></div>
                  </div>
                  <span className="text-sm text-gray-600">
                    {stats?.products?.activeProducts || 0}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-gray-700">Low Stock Items</span>
                <div className="flex items-center gap-2">
                  <Badge variant="destructive">
                    {stats?.products?.lowStockProducts || 0}
                  </Badge>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-gray-700">Pending Orders</span>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">
                    {stats?.orders?.pendingOrders || 0}
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ReportsSection({ stats }: { stats: any }) {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Sales Reports</h1>
        <p className="text-gray-600">Analytics and insights for your business</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Performance Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="text-center">
                <p className="text-3xl font-bold text-primary">
                  KSh {stats?.orders?.revenue?.toLocaleString() || 0}
                </p>
                <p className="text-gray-600">Total Revenue</p>
              </div>
              
              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-gray-900">
                    {stats?.orders?.totalOrders || 0}
                  </p>
                  <p className="text-sm text-gray-600">Total Orders</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">
                    {stats?.products?.totalProducts || 0}
                  </p>
                  <p className="text-sm text-gray-600">Products Listed</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Category Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8 text-gray-500">
              <BarChart3 className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Detailed analytics coming soon</p>
              <p className="text-sm">Chart integration in development</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
