import { useAuth } from "@/context/AuthContext";
import { Link } from "react-router-dom";

const NotFound = () => {
  const { logout } = useAuth();
  logout();
  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center p-6">
      <h1 className="text-6xl font-bold text-gray-800">404</h1>
      <p className="mt-4 text-lg text-gray-600">
        Oops! The page you’re looking for doesn’t exist.
      </p>
      <Link
        to="/"
        className="mt-6 px-6 py-2 bg-primary text-white rounded-md hover:bg-primary/90 transition"
      >
        Go back home
      </Link>
    </div>
  );
};

export default NotFound;
