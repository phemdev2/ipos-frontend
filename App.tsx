import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Product, CartItem, Variant, PaymentMethod, Transaction } from './types';
import { PRODUCTS } from './constants';
import { Cart } from './components/Cart';
import { ProductCard } from './components/ProductCard';
import { VariantModal } from './components/VariantModal';
import { PaymentModal } from './components/PaymentModal';
import { ReceiptModal } from './components/ReceiptModal';
import { CartManagerModal } from './components/CartManagerModal';
import { BarcodeScannerModal } from './components/BarcodeScannerModal';
import { TransactionsModal } from './components/TransactionsModal';

const App: React.FC = () => {
  const [carts, setCarts] = useState<CartItem[][]>([[]]);
  const [activeCartIndex, setActiveCartIndex] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showReceipt, setShowReceipt] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [premiumFilter, setPremiumFilter] = useState('All');
  const [showCartManager, setShowCartManager] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [showVariantModal, setShowVariantModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  
  // Features state
  const [showScanner, setShowScanner] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // New state for keyboard navigation
  const [activeSearchIndex, setActiveSearchIndex] = useState(0);
  const [showShortcutsModal, setShowShortcutsModal] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const cart = carts[activeCartIndex];

  const categories = useMemo(() => ['All', ...Array.from(new Set(PRODUCTS.map(p => p.category)))], []);

  const searchResults = useMemo(() => {
    if (searchQuery.trim() === '') return [];
    return PRODUCTS.filter(product =>
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.barcode.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  const filteredProducts = useMemo(() => {
    let result = selectedCategory === 'All'
      ? PRODUCTS
      : PRODUCTS.filter(p => p.category === selectedCategory);

    if (premiumFilter === 'Premium') {
      result = result.filter(p => p.isPremium);
    } else if (premiumFilter === 'Regular') {
      result = result.filter(p => !p.isPremium);
    }
    return result;
  }, [selectedCategory, premiumFilter]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setShowSearchResults(query.trim() !== '');
    setActiveSearchIndex(0);
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent) => {
    if (!showSearchResults || searchResults.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveSearchIndex(prev => (prev + 1) % searchResults.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveSearchIndex(prev => (prev - 1 + searchResults.length) % searchResults.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const product = searchResults[activeSearchIndex];
      if (product) {
        openVariantModal(product);
        setSearchQuery('');
        setShowSearchResults(false);
        searchInputRef.current?.blur();
      }
    }
  };

  const handleScan = (decodedText: string) => {
    // 1. Close the scanner
    setShowScanner(false);

    // 2. Pre-process scanned text
    const scannedCode = decodedText.replace(/[\s\r\n]+/g, '').trim();
    if (!scannedCode) return;

    // 3. Advanced Product Lookup
    let product = PRODUCTS.find(p => {
        if (p.barcode === scannedCode) return true;
        
        const pNormalized = p.barcode.replace(/^0+/, '');
        const sNormalized = scannedCode.replace(/^0+/, '');
        if (pNormalized === sNormalized) return true;

        if (scannedCode.length > 8 && p.barcode.includes(scannedCode)) return true;
        if (p.barcode.length > 8 && scannedCode.includes(p.barcode)) return true;

        return false;
    });

    // 4. Update UI
    if (product) {
      if (soundEnabled) {
          const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3'); 
          audio.play().catch(e => console.log('Audio play failed', e));
      }

      setSearchQuery(product.barcode);
      openVariantModal(product);
    } else {
      setSearchQuery(scannedCode);
    }
    
    setShowSearchResults(true);
    setActiveSearchIndex(0);
  };

  const openVariantModal = (product: Product) => {
    setSelectedProduct(product);
    setShowVariantModal(true);
  };

  const addToCart = (product: Product, variant: Variant, quantity: number = 1) => {
    const newCarts = [...carts];
    const cartItem: CartItem = {
      id: product.id,
      productId: product.id,
      name: product.name,
      image: product.image,
      isPremium: product.isPremium,
      variantId: variant.id,
      variantName: variant.name,
      price: variant.price,
      quantity: quantity
    };

    const currentCart = newCarts[activeCartIndex];
    const existingItemIndex = currentCart.findIndex(
      item => item.productId === product.id && item.variantId === variant.id
    );

    if (existingItemIndex > -1) {
      // Update existing item
      const updatedItem = { ...currentCart[existingItemIndex] };
      updatedItem.quantity += quantity;
      currentCart[existingItemIndex] = updatedItem;
    } else {
      // Add new item
      currentCart.push(cartItem);
    }

    newCarts[activeCartIndex] = [...currentCart];
    setCarts(newCarts);
    setShowVariantModal(false);
    setSelectedProduct(null);
  };

  const removeFromCart = (productId: number, variantId: string) => {
    const newCarts = [...carts];
    newCarts[activeCartIndex] = newCarts[activeCartIndex].filter(
      item => !(item.productId === productId && item.variantId === variantId)
    );
    setCarts(newCarts);
  };

  const updateQuantity = (productId: number, variantId: string, quantity: number) => {
    const newCarts = [...carts];
    if (quantity <= 0) {
      newCarts[activeCartIndex] = newCarts[activeCartIndex].filter(
        item => !(item.productId === productId && item.variantId === variantId)
      );
    } else {
      newCarts[activeCartIndex] = newCarts[activeCartIndex].map(item =>
        item.productId === productId && item.variantId === variantId
          ? { ...item, quantity }
          : item
      );
    }
    setCarts(newCarts);
  };

  const clearCart = () => {
    if (window.confirm("Are you sure you want to clear the cart?")) {
        const newCarts = [...carts];
        newCarts[activeCartIndex] = [];
        setCarts(newCarts);
    }
  };

  const createNewCart = () => {
    setCarts([...carts, []]);
    setActiveCartIndex(carts.length);
    setShowCartManager(false);
  };

  const switchCart = (index: number) => {
    setActiveCartIndex(index);
    setShowCartManager(false);
  };

  const deleteCart = (index: number) => {
    if (carts.length === 1) {
      alert('Cannot delete the last cart');
      return;
    }
    const newCarts = carts.filter((_, i) => i !== index);
    setCarts(newCarts);
    if (activeCartIndex >= newCarts.length) {
      setActiveCartIndex(newCarts.length - 1);
    } else if (activeCartIndex === index) {
       setActiveCartIndex(Math.max(0, index - 1));
    } else if (activeCartIndex > index) {
       setActiveCartIndex(activeCartIndex - 1);
    }
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal * 0.1;
  const total = subtotal + tax;

  const checkout = () => {
    if (cart.length > 0) {
      setShowPaymentModal(true);
    }
  };

  const completeTransaction = (method: PaymentMethod) => {
    setPaymentMethod(method);
    setShowPaymentModal(false);
    setShowReceipt(true);
  };

  const finishTransaction = () => {
    // 1. Create Transaction Record
    const transaction: Transaction = {
        id: Date.now().toString() + Math.random().toString().slice(2, 6),
        timestamp: Date.now(),
        items: [...cart],
        subtotal,
        tax,
        total,
        paymentMethod: paymentMethod!
    };

    // 2. Save to history
    setTransactions(prev => [transaction, ...prev]);

    // 3. Reset Cart
    const newCarts = [...carts];
    newCarts[activeCartIndex] = [];
    setCarts(newCarts);
    setShowReceipt(false);
    setShowCart(false);
    setPaymentMethod(null);
  };

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      const isInput = (e.target as HTMLElement).tagName === 'INPUT' || (e.target as HTMLElement).tagName === 'TEXTAREA';

      // Focus Search: F2 or / (if not in input)
      if (e.key === 'F2' || (e.key === '/' && !isInput)) {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }

      // Checkout: F12 or Ctrl+Enter
      if (e.key === 'F12' || (e.ctrlKey && e.key === 'Enter')) {
        e.preventDefault();
        if (cart.length > 0) checkout();
        return;
      }

      // New Cart: Alt+N
      if (e.altKey && (e.key === 'n' || e.key === 'N')) {
        e.preventDefault();
        createNewCart();
        return;
      }

      // Switch Carts: Alt+Left/Right
      if (e.altKey && e.key === 'ArrowRight') {
        e.preventDefault();
        if (carts.length > 1) switchCart((activeCartIndex + 1) % carts.length);
        return;
      }
      if (e.altKey && e.key === 'ArrowLeft') {
        e.preventDefault();
        if (carts.length > 1) switchCart((activeCartIndex - 1 + carts.length) % carts.length);
        return;
      }

      // Toggle Shortcuts Help: Shift+?
      if (e.key === '?') {
          if (!isInput) {
               e.preventDefault();
               setShowShortcutsModal(prev => !prev);
          }
      }

      // Escape Handling
      if (e.key === 'Escape') {
        if (showSearchResults) {
          setShowSearchResults(false);
          setSearchQuery('');
          searchInputRef.current?.blur();
        } else if (showVariantModal) {
          setShowVariantModal(false);
        } else if (showPaymentModal) {
          setShowPaymentModal(false);
        } else if (showReceipt) {
           finishTransaction();
        } else if (showShortcutsModal) {
            setShowShortcutsModal(false);
        } else if (showScanner) {
            setShowScanner(false);
        } else if (showHistory) {
            setShowHistory(false);
        }
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [cart, carts, activeCartIndex, showSearchResults, showVariantModal, showPaymentModal, showReceipt, showShortcutsModal, showScanner, showHistory, paymentMethod]);

  return (
    <div className="h-screen w-full bg-gradient-to-br from-blue-50 to-indigo-100 font-sans flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex-none bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg z-40">
        <div className="w-full px-6 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <i className="fas fa-cash-register"></i>
              POS System
            </h1>
          </div>
          <div className="flex items-center gap-3">
              <button 
                  onClick={() => setSoundEnabled(!soundEnabled)}
                  className="hidden lg:flex items-center justify-center text-blue-100 hover:text-white transition-colors w-9 h-9 rounded-full bg-blue-700 bg-opacity-30 border border-blue-400 border-opacity-30"
                  title={soundEnabled ? "Mute Sound" : "Enable Sound"}
              >
                  <i className={`fas fa-${soundEnabled ? 'volume-up' : 'volume-mute'}`}></i>
              </button>

              <button 
                  onClick={() => setShowHistory(true)}
                  className="hidden lg:flex items-center gap-2 text-blue-100 hover:text-white transition-colors text-sm font-semibold bg-blue-700 bg-opacity-30 px-3 py-1.5 rounded-lg border border-blue-400 border-opacity-30"
                  title="Transaction History"
              >
                  <i className="fas fa-history"></i>
                  <span>History</span>
              </button>

              <button 
                  onClick={() => setShowShortcutsModal(true)}
                  className="hidden lg:flex items-center gap-2 text-blue-100 hover:text-white transition-colors text-sm font-semibold bg-blue-700 bg-opacity-30 px-3 py-1.5 rounded-lg border border-blue-400 border-opacity-30"
                  title="Keyboard Shortcuts (?)"
              >
                  <i className="fas fa-keyboard"></i>
                  <span>Shortcuts</span>
              </button>

              {/* Mobile Cart Button */}
              <div className="lg:hidden flex gap-2">
                <button
                  onClick={() => setShowCartManager(!showCartManager)}
                  className="relative bg-white text-blue-600 px-3 py-2 rounded-lg font-bold hover:bg-blue-50 transition-colors text-sm"
                  title="Manage Carts"
                >
                  <i className="fas fa-list"></i>
                </button>
                <button
                  onClick={() => setShowCart(!showCart)}
                  className="relative bg-white text-blue-600 px-4 py-2 rounded-lg font-bold hover:bg-blue-50 transition-colors"
                >
                  <i className="fas fa-shopping-cart mr-2"></i>
                  {cart.length > 0 && (
                    <span className="absolute top-0 right-0 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-bold">
                      {cart.length}
                    </span>
                  )}
                </button>
              </div>
          </div>
        </div>
      </div>

      <div className="flex-1 w-full px-4 py-4 overflow-hidden">
        <div className="h-full grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Products Section - 75% width on large screens */}
          <div className="lg:col-span-8 xl:col-span-9 h-full flex flex-col">
            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
              {/* Search Bar & Scanner */}
              <div className="mb-6 relative z-30 flex gap-2">
                <div className="relative flex-1">
                  <input
                    ref={searchInputRef}
                    type="text"
                    placeholder="Search product (Press '/')"
                    value={searchQuery}
                    onChange={(e) => handleSearch(e.target.value)}
                    onKeyDown={handleSearchKeyDown}
                    className="w-full px-5 py-3 rounded-lg border-2 border-gray-300 focus:border-blue-600 focus:outline-none shadow-sm text-gray-800 placeholder-gray-500"
                  />
                  <i className="fas fa-search absolute right-4 top-3.5 text-gray-400 text-lg"></i>
                </div>
                
                <button
                    onClick={() => setShowScanner(true)}
                    className="bg-gray-800 hover:bg-gray-900 text-white px-4 rounded-lg shadow-sm transition-colors flex items-center justify-center"
                    title="Scan Barcode"
                >
                    <i className="fas fa-barcode text-xl"></i>
                </button>

                {/* Search Results Dropdown */}
                {showSearchResults && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-white border-2 border-blue-400 rounded-lg shadow-xl max-h-96 overflow-y-auto z-50">
                     {searchResults.length > 0 ? (
                      <div className="p-2">
                        {searchResults.map((product, index) => (
                          <div
                            key={product.id}
                            className={`p-3 cursor-pointer rounded-lg border flex justify-between items-center group transition-all ${
                                index === activeSearchIndex 
                                ? 'bg-blue-100 border-blue-400' 
                                : 'hover:bg-blue-50 border-transparent hover:border-blue-300'
                            }`}
                            onClick={() => {
                                openVariantModal(product);
                                setSearchQuery('');
                                setShowSearchResults(false);
                            }}
                          >
                            <div className="flex items-center gap-3 flex-1">
                              <span className="text-3xl">{product.image}</span>
                              <div>
                                <p className="font-bold text-gray-800">{product.name}</p>
                                <p className="text-xs text-gray-500">Barcode: {product.barcode}</p>
                                <p className="text-sm text-gray-600">{product.category}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="font-bold text-blue-600">${product.variants[0].price.toFixed(2)}</p>
                              {product.isPremium && (
                                <span className="text-orange-600 font-bold text-xs">
                                  <i className="fas fa-crown"></i> Premium
                                </span>
                              )}
                            </div>
                            <div className={`ml-3 text-blue-600 transition-opacity ${index === activeSearchIndex ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                                <i className="fas fa-arrow-right text-xl"></i>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-4 text-center">
                          <i className="fas fa-search text-gray-300 text-2xl mb-2"></i>
                          <p className="text-gray-600 font-semibold">No products found for "{searchQuery}"</p>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Category Filter */}
              <div className="mb-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-3 gap-2">
                    <h2 className="text-xl font-bold text-gray-800">Products</h2>
                    <div className="flex gap-2">
                         {['All', 'Regular', 'Premium'].map(filter => (
                          <button
                            key={filter}
                            onClick={() => setPremiumFilter(filter)}
                            className={`px-3 py-1 rounded-full text-sm font-semibold transition-all duration-300 ${
                              premiumFilter === filter
                                ? 'bg-gradient-to-r from-yellow-400 to-orange-400 text-white shadow'
                                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                            }`}
                          >
                            {filter === 'Premium' ? <i className="fas fa-crown mr-1"></i> : null}
                            {filter}
                          </button>
                        ))}
                    </div>
                </div>
                
                <div className="flex flex-wrap gap-2">
                  {categories.map(category => (
                    <button
                      key={category}
                      onClick={() => setSelectedCategory(category)}
                      className={`px-4 py-1.5 rounded-full font-semibold text-sm transition-all duration-300 ${
                        selectedCategory === category
                          ? 'bg-blue-600 text-white shadow-md'
                          : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              </div>

              {/* Products Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-3 pb-20 lg:pb-4">
                {filteredProducts.map(product => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onClick={openVariantModal}
                    onAddToCart={addToCart}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Cart Section - Desktop (25% width on large screens) */}
          <div className="hidden lg:block lg:col-span-4 xl:col-span-3 h-full">
            <div className="h-full flex flex-col gap-3">
              {/* Cart Tabs */}
              <div className="bg-white rounded-lg shadow-md p-2 flex-none">
                <div className="flex justify-between items-center mb-2 px-1">
                  <h3 className="font-bold text-gray-800 text-sm">Carts</h3>
                  <button
                    onClick={createNewCart}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-2 py-0.5 rounded text-xs font-bold transition-colors"
                    title="Create new cart (Alt+N)"
                  >
                    <i className="fas fa-plus mr-1"></i>New
                  </button>
                </div>
                <div className="space-y-1.5 max-h-24 overflow-y-auto">
                  {carts.map((c, index) => (
                    <div key={index} className="flex gap-1">
                      <button
                        onClick={() => switchCart(index)}
                        className={`flex-1 px-2 py-1.5 rounded text-xs font-semibold transition-all text-left ${
                          activeCartIndex === index
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                         <span className="flex justify-between w-full">
                             <span>Cart {index + 1}</span>
                             <span>({c.length})</span>
                         </span>
                      </button>
                      {carts.length > 1 && (
                        <button
                          onClick={() => deleteCart(index)}
                          className="px-2 py-1 bg-red-500 hover:bg-red-600 text-white rounded text-xs transition-colors"
                          title="Delete cart"
                        >
                          <i className="fas fa-trash"></i>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex-1 overflow-hidden">
                <Cart
                  cart={cart}
                  onRemove={removeFromCart}
                  onUpdateQuantity={updateQuantity}
                  onClearCart={clearCart}
                  onCheckout={checkout}
                  subtotal={subtotal}
                  tax={tax}
                  total={total}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Cart Manager Modal */}
      {showCartManager && (
        <CartManagerModal
          carts={carts}
          activeCartIndex={activeCartIndex}
          onSwitchCart={switchCart}
          onDeleteCart={deleteCart}
          onCreateCart={createNewCart}
          onClose={() => setShowCartManager(false)}
        />
      )}

      {/* Mobile Cart Modal */}
      {showCart && (
        <div className="fixed inset-0 bg-black bg-opacity-50 lg:hidden z-50 flex flex-col">
          <div className="bg-white flex-1 rounded-t-2xl flex flex-col mt-20">
            <div className="sticky top-0 bg-white border-b p-4 flex justify-between items-center rounded-t-2xl">
              <h3 className="text-lg font-bold">Shopping Cart ({activeCartIndex + 1})</h3>
              <button
                onClick={() => setShowCart(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <i className="fas fa-times text-2xl"></i>
              </button>
            </div>
            <div className="flex-1 overflow-hidden p-2">
              <Cart
                cart={cart}
                onRemove={removeFromCart}
                onUpdateQuantity={updateQuantity}
                onClearCart={clearCart}
                onCheckout={checkout}
                subtotal={subtotal}
                tax={tax}
                total={total}
              />
            </div>
          </div>
        </div>
      )}

      {/* Variant Selection Modal */}
      {showVariantModal && selectedProduct && (
        <VariantModal
          product={selectedProduct}
          onClose={() => setShowVariantModal(false)}
          onAddToCart={addToCart}
        />
      )}

      {/* Barcode Scanner Modal */}
      {showScanner && (
        <BarcodeScannerModal
          onClose={() => setShowScanner(false)}
          onScan={handleScan}
        />
      )}

      {/* Payment Method Modal */}
      {showPaymentModal && (
        <PaymentModal
          total={total}
          onClose={() => setShowPaymentModal(false)}
          onSelectPayment={completeTransaction}
        />
      )}

      {/* Receipt Modal */}
      {showReceipt && paymentMethod && (
        <ReceiptModal
          cart={cart}
          subtotal={subtotal}
          tax={tax}
          total={total}
          paymentMethod={paymentMethod}
          onClose={finishTransaction}
        />
      )}

      {/* History Modal */}
      {showHistory && (
          <TransactionsModal 
            transactions={transactions} 
            onClose={() => setShowHistory(false)} 
          />
      )}

      {/* Keyboard Shortcuts Modal */}
      {showShortcutsModal && (
          <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center p-4 z-[60]" onClick={() => setShowShortcutsModal(false)}>
              <div className="bg-white rounded-lg shadow-2xl max-w-lg w-full p-6 animate-fade-in" onClick={e => e.stopPropagation()}>
                  <div className="flex justify-between items-center mb-6">
                      <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                          <i className="fas fa-keyboard text-blue-600"></i> Keyboard Shortcuts
                      </h2>
                      <button onClick={() => setShowShortcutsModal(false)} className="text-gray-400 hover:text-gray-600">
                          <i className="fas fa-times text-xl"></i>
                      </button>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-3">
                          <h3 className="font-bold text-gray-500 text-sm uppercase tracking-wide border-b pb-1">General</h3>
                          <div className="flex justify-between text-sm">
                              <span className="text-gray-700">Search Product</span>
                              <span className="font-mono bg-gray-100 px-2 py-0.5 rounded border border-gray-300 text-xs font-bold">F2 /</span>
                          </div>
                          <div className="flex justify-between text-sm">
                              <span className="text-gray-700">Checkout</span>
                              <span className="font-mono bg-gray-100 px-2 py-0.5 rounded border border-gray-300 text-xs font-bold">F12</span>
                          </div>
                          <div className="flex justify-between text-sm">
                              <span className="text-gray-700">Shortcuts Help</span>
                              <span className="font-mono bg-gray-100 px-2 py-0.5 rounded border border-gray-300 text-xs font-bold">?</span>
                          </div>
                           <div className="flex justify-between text-sm">
                              <span className="text-gray-700">Close Modal</span>
                              <span className="font-mono bg-gray-100 px-2 py-0.5 rounded border border-gray-300 text-xs font-bold">Esc</span>
                          </div>
                      </div>
                      <div className="space-y-3">
                          <h3 className="font-bold text-gray-500 text-sm uppercase tracking-wide border-b pb-1">Cart Management</h3>
                          <div className="flex justify-between text-sm">
                              <span className="text-gray-700">New Cart</span>
                              <span className="font-mono bg-gray-100 px-2 py-0.5 rounded border border-gray-300 text-xs font-bold">Alt + N</span>
                          </div>
                          <div className="flex justify-between text-sm">
                              <span className="text-gray-700">Next Cart</span>
                              <span className="font-mono bg-gray-100 px-2 py-0.5 rounded border border-gray-300 text-xs font-bold">Alt + →</span>
                          </div>
                          <div className="flex justify-between text-sm">
                              <span className="text-gray-700">Previous Cart</span>
                              <span className="font-mono bg-gray-100 px-2 py-0.5 rounded border border-gray-300 text-xs font-bold">Alt + ←</span>
                          </div>
                      </div>
                      <div className="col-span-2 space-y-3 mt-2">
                           <h3 className="font-bold text-gray-500 text-sm uppercase tracking-wide border-b pb-1">Navigation</h3>
                           <div className="flex justify-between text-sm">
                               <span className="text-gray-700">Navigate Search / Variants</span>
                               <span className="font-mono bg-gray-100 px-2 py-0.5 rounded border border-gray-300 text-xs font-bold">↑ ↓</span>
                           </div>
                           <div className="flex justify-between text-sm">
                               <span className="text-gray-700">Select / Add</span>
                               <span className="font-mono bg-gray-100 px-2 py-0.5 rounded border border-gray-300 text-xs font-bold">Enter</span>
                           </div>
                      </div>
                  </div>
                  
                  <div className="mt-6 pt-4 border-t text-center">
                      <button onClick={() => setShowShortcutsModal(false)} className="bg-blue-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-700 transition-colors">
                          Got it
                      </button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default App;