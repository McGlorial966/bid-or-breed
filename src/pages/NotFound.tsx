
import { useEffect } from "react";
import { useLocation, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-grow flex items-center justify-center bg-bidbreed-light-gray py-16">
        <div className="container mx-auto px-4 text-center">
          <div className="w-24 h-24 rounded-full bg-bidbreed-purple/20 flex items-center justify-center mx-auto mb-6">
            <span className="text-5xl font-bold text-bidbreed-purple">404</span>
          </div>
          <h1 className="text-4xl font-bold mb-4 text-bidbreed-dark-text">Page Not Found</h1>
          <p className="text-xl text-gray-600 mb-8 max-w-md mx-auto">
            Sorry, we couldn't find the page you're looking for. It might have been moved or doesn't exist.
          </p>
          <Link to="/">
            <Button className="bg-bidbreed-purple hover:bg-bidbreed-deep-purple text-white">
              Return to Home
            </Button>
          </Link>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default NotFound;
