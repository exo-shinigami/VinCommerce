import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Router as WouterRouter, Switch, useLocation } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { WishlistProvider } from "./contexts/WishlistContext";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import ProductListing from "./pages/ProductListing";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Payment from "./pages/Payment";
import OrderConfirmation from "./pages/OrderConfirmation";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import UserProfile from "./pages/UserProfile";
import AdminDashboard from "./pages/AdminDashboard";
import Wishlist from "./pages/Wishlist";
import About from "./pages/About";

const getWouterBase = () => {
  const baseUrl = import.meta.env.BASE_URL;
  if (baseUrl === "/") return "/";
  return baseUrl.endsWith("/") ? baseUrl.slice(0, -1) : baseUrl;
};

function AppRouter() {
  const [location] = useLocation();

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <main className="flex-grow">
        <div key={location} className="animate-fade-in">
          <Switch>
            <Route path={"/"} component={Home} />
            <Route path={"/products"} component={ProductListing} />
            <Route path={"/products/:id"} component={ProductDetail} />
            <Route path={"/cart"} component={Cart} />
            <Route path={"/checkout"} component={Checkout} />
            <Route path={"/payment/:orderId"} component={Payment} />
            <Route path={"/order-confirmation/:orderId"} component={OrderConfirmation} />
            <Route path={"/login"} component={Login} />
            <Route path={"/signup"} component={Signup} />
            <Route path={"/profile"} component={UserProfile} />
            <Route path={"/admin"} component={AdminDashboard} />
            <Route path={"/wishlist"} component={Wishlist} />
            <Route path={"/about"} component={About} />
            <Route path={"/404"} component={NotFound} />
            {/* Final fallback route */}
            <Route component={NotFound} />
          </Switch>
        </div>
      </main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <WishlistProvider>
          <TooltipProvider>
            <Toaster />
            <WouterRouter base={getWouterBase()}>
              <AppRouter />
            </WouterRouter>
          </TooltipProvider>
        </WishlistProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
