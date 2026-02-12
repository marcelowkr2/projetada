import { Link } from 'react-router-dom';
import { Package, Truck, Lightbulb, Factory } from 'lucide-react';

const Navbar = () => {
  return (
    <nav className="bg-slate-800 text-white p-4 shadow-lg">
      <div className="container mx-auto flex justify-between items-center">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold">
          <Factory className="text-blue-400" />
          <span>Industry Inventory</span>
        </Link>
        <div className="flex gap-6">
          <Link to="/products" className="flex items-center gap-1 hover:text-blue-300 transition">
            <Package size={18} />
            <span>Products</span>
          </Link>
          <Link to="/raw-materials" className="flex items-center gap-1 hover:text-blue-300 transition">
            <Truck size={18} />
            <span>Raw Materials</span>
          </Link>
          <Link to="/suggestions" className="flex items-center gap-1 hover:text-blue-300 transition">
            <Lightbulb size={18} />
            <span>Suggestions</span>
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
