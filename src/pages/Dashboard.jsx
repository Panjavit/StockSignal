import { useEffect, useState, useRef } from 'react';
import { ChevronLeft, ChevronRight, ChevronUp, ChevronDown, Search, LineChart, Inbox } from 'lucide-react';
import { HomeIcon, Cog6ToothIcon, UserIcon } from '@heroicons/react/24/solid';
import StockSignal from '../components/StockSignal';
import AllStock from '../components/AllStock';
import Setting from '../components/Setting';
import { useNavigate } from 'react-router-dom';
import { FixedSizeList as List } from 'react-window';

function Dashboard() {
    const [collapsed, setCollapsed] = useState(false);
    const [activeMenu, setActiveMenu] = useState('dashboard');
    const [switchState, setSwitchState] = useState(true);
    const [stockDetail, setStockDetail] = useState(null);
    const [AllStockData, setAllStock] = useState([]);
    const [expanded, setExpanded] = useState(false);
    const navigate = useNavigate();

    const [searchTerm, setSearchTerm] = useState('');
    const [showDropdown, setShowDropdown] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const didFetch = useRef(false);

    // สร้าง favoriteStocks จาก AllStockData โดยตรง
    const favoriteStocks = AllStockData.filter(stock => stock.isFavorite);

    const handleToggleFavorite = (symbolToToggle) => {
        const updatedStocks = AllStockData.map(stock => {
            if (stock.stockSymbol === symbolToToggle) {
                return { ...stock, isFavorite: !stock.isFavorite };
            }
            return stock;
        });
        setAllStock(updatedStocks);
        // อัปเดต localStorage ด้วยข้อมูลล่าสุดเสมอ
        localStorage.setItem('AllStock', JSON.stringify(updatedStocks));
    };

    useEffect(() => {
        if (didFetch.current) return;
        didFetch.current = true;

        async function fetchStocksOnce() {
            setLoading(true);
            setError(null);
            try {
                const response = await fetch(`http://127.0.0.1:3007/StockData`);
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }
                const json = await response.json();
                const stocksFromAPI = Array.isArray(json.data) ? json.data : [];

                // อ่านข้อมูล isFavorite จาก localStorage
                const savedStocksRaw = localStorage.getItem('AllStock');
                const savedStocks = savedStocksRaw ? JSON.parse(savedStocksRaw) : [];
                const favoriteMap = new Map(savedStocks.filter(s => s.isFavorite).map(s => [s.stockSymbol, true]));

                // รวมข้อมูลจาก API กับข้อมูล isFavorite ที่บันทึกไว้
                const enrichedData = stocksFromAPI.map(stock => ({
                    ...stock,
                    isFavorite: favoriteMap.has(stock.stockSymbol) || false,
                }));

                setAllStock(enrichedData);
                localStorage.setItem('AllStock', JSON.stringify(enrichedData));

            } catch (err) {
                setError(err.message || "Unknown error");
                console.error("Failed to fetch stock data:", err);
            } finally {
                setLoading(false);
            }
        }

        fetchStocksOnce();
    }, []);

    const filteredStocksForSearch = AllStockData.filter((stock) => {
        const search = searchTerm.toLowerCase();
        return (
            stock.stockSymbol?.toLowerCase().includes(search) ||
            (stock.EngCompanyName && stock.EngCompanyName.toLowerCase().includes(search))
        );
    });

    const handleSelect = (stock) => {
        setStockDetail(stock);
        setActiveMenu('dashboard');
        setSwitchState(false);
        setShowDropdown(false);
    };

    return (
        <div className={`bg-[#202431] min-h-screen min-w-[99vw] max-w-[100vw]`}>
            {/* Sidebar */}
            <div className={`fixed top-4 left-4 bg-[#2E3343] min-h-[96vh] rounded-xl text-white transition-all duration-300 ease-in-out ${collapsed ? 'w-20' : 'w-64'}`}>
                <div className={`flex items-start ${collapsed ? 'justify-center' : 'justify-between'} p-4`}>
                    <span className={`${collapsed && 'hidden'} cursor-pointer`} onClick={() => navigate('/')} >
                        <img src="/images/logo.png" alt="Logo" className="h-20" />
                    </span>
                    <div onClick={() => setCollapsed(!collapsed)} className="cursor-pointer hover:bg-gray-700 rounded-full transition-colors p-1">
                        {collapsed ? <ChevronRight size={30} /> : <ChevronLeft size={30} />}
                    </div>
                </div>
                {!collapsed && <div className='px-4 mt-4 mb-1 text-sm text-[#868686]'>MAIN MENU</div>}
                <nav className={`space-y-3 px-4 text-white ${collapsed ? 'mt-4' : ''}`}>
                    <div onClick={() => { setActiveMenu('dashboard'); setSwitchState(true); }} className={`flex items-center ${collapsed ? 'justify-center' : ''} space-x-3 p-2 rounded cursor-pointer transition ${activeMenu === 'dashboard' ? 'bg-[#5D6275]' : 'hover:bg-[#5D6275]'}`}>
                        <HomeIcon className="w-6 h-6" />
                        {!collapsed && <span className="text-lg">My Watchlist</span>}
                    </div>
                    <div onClick={() => { setActiveMenu('stock'); setSwitchState(true); }} className={`flex items-center ${collapsed ? 'justify-center' : ''} space-x-3 p-2 rounded cursor-pointer transition ${activeMenu === 'stock' ? 'bg-[#5D6275]' : 'hover:bg-[#5D6275]'}`}>
                        <LineChart size={25} />
                        {!collapsed && <span className="text-lg">หุ้น</span>}
                    </div>
                </nav>
                {!collapsed && <div className='px-4 mt-8 mb-1 text-sm text-[#868686]'>PREFERENCES</div>}
                <nav className={`space-y-3 px-4 text-white ${collapsed ? 'mt-4' : ''}`}>
                    <div onClick={() => { setActiveMenu('setting'); setSwitchState(true); }} className={`flex items-center ${collapsed ? 'justify-center' : ''} space-x-3 p-2 rounded cursor-pointer transition ${activeMenu === 'setting' ? 'bg-[#5D6275]' : 'hover:bg-[#5D6275]'}`}>
                        <Cog6ToothIcon className="w-6 h-6" />
                        {!collapsed && <span className="text-lg">การตั้งค่า</span>}
                    </div>
                </nav>
                {!collapsed && <hr className="border-[#868686] my-2 w-4/5 mx-auto" />}
                {!collapsed &&
                    <div className="px-4 mt-8">
                        <div className="flex items-center space-x-4 cursor-pointer select-none" onClick={() => setExpanded(!expanded)}>
                            {expanded ? <ChevronUp className="w-5 h-5 text-[#868686]" /> : <ChevronDown className="w-5 h-5 text-[#868686]" />}
                            <div className="text-sm text-[#868686] font-semibold">WATCHLIST</div>
                        </div>
                        <div className={`transition-all duration-300 transform origin-top ${expanded ? 'max-h-64 opacity-100' : 'max-h-0 opacity-0 pointer-events-none'}`}>
                            <nav className="mt-3 text-white max-h-64 overflow-y-auto">
                                {favoriteStocks.map((stock, index) => (
                                    <div key={index} className="flex items-center p-2 justify-between">
                                        <div className="flex items-center space-x-3">
                                            <img src={stock.logo} alt={`${stock.stockSymbol} logo`} className="w-6 h-6 rounded-full object-cover" />
                                            <span className="text-md flex text-white gap-1">
                                                <div className='text-gray-500'>{stock.stockSymbol.split(':').pop()}</div>
                                                </span>
                                        </div>
                                        <div className={`${stock.changePct >= 0 ? 'text-[#41DC8E]' : 'text-[#FF8282]'}`}>
                                            {stock.changePct > 0 ? '+' : ''}{stock.changePct}%
                                        </div>
                                    </div>
                                ))}
                            </nav>
                        </div>
                    </div>
                }
            </div>

            {/* Content */}
            <div className={`flex-1 relative transition-all min-h-screen duration-300 ${collapsed ? 'ml-24' : 'ml-68'}`}>
                <header className="sticky top-0 z-50 flex flex-col items-center justify-between px-4 py-4 bg-[#1F2230] text-white shadow-md">
                    <div className='flex items-center justify-between w-full'>
                        <div className="relative w-full max-w-sm">
                            <input
                                type="text"
                                placeholder="ค้นหาหุ้น"
                                className="w-full pl-10 pr-10 py-2 rounded-lg bg-[#5D6275] text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#41DC8E]"
                                value={searchTerm}
                                onChange={(e) => { setSearchTerm(e.target.value); setShowDropdown(true); }}
                                onFocus={() => setShowDropdown(true)}
                                onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
                            />
                            <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                            {showDropdown && searchTerm.trim() !== '' && (
                                <div className="absolute z-10 mt-1 w-full bg-[#2E3343] border border-gray-600 rounded-lg shadow-lg max-h-80 overflow-y-auto">
                                    {filteredStocksForSearch.length > 0 ? (
                                        filteredStocksForSearch.map((stock, index) => (
                                            <div key={index} className="px-4 py-2 cursor-pointer flex items-center hover:bg-[#3E4355]" onClick={() => handleSelect(stock)}>
                                                <img src={stock.logo} alt={stock.stockSymbol} className="w-10 h-10 rounded-full object-cover" />
                                                <div className="flex-1 px-4">
                                                    <div className="text-sm font-medium">{stock.stockSymbol}</div>
                                                    <div className="text-xs">{stock.EngCompanyName}</div>
                                                </div>
                                                <div className={`text-sm font-medium ${stock.changePct >= 0 ? 'text-green-300' : 'text-red-400'}`}>
                                                    {stock.changePct > 0 ? `+${stock.changePct}%` : `${stock.changePct}%`}
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <div className="px-4 py-3 text-gray-400">ไม่พบหุ้นที่ค้นหา</div>
                                    )}
                                </div>
                            )}
                        </div>
                        <div className="flex items-center gap-6">
                            <div className="flex items-center gap-2">
                                <div>Jonanathan Wong</div>
                                <div className="w-10 h-10 bg-gray-500 rounded-full flex items-center justify-center">
                                    <UserIcon className="w-6 h-6 text-white" />
                                </div>
                            </div>
                        </div>
                    </div>
                    <hr className='w-full mx-auto border-b-1 mt-4 border-[#868686]' />
                </header>

                <main>
                    {loading ? (
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-100">
                            <img src="/icons/OliveSpinner.svg" alt="Loading..." className="w-16 h-16 animate-spin mb-2" />
                            <div className="text-lg font-semibold text-gray-300">Loading stock data...</div>
                        </div>
                    ) : error ? (
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-red-400">
                             <Inbox className="w-20 h-20 mb-4 opacity-70" />
                             <div className="text-xl font-bold">เกิดข้อผิดพลาดในการโหลดข้อมูล</div>
                             <p className="text-md text-gray-400">{error}</p>
                        </div>
                    ) : (
                        <>
                            {activeMenu === 'dashboard' && (
                                favoriteStocks.length === 0 ? (
                                    <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400">
                                        <Inbox className="w-20 h-20 mb-4 opacity-70" />
                                        <div className="text-xl font-bold">ไม่มีหุ้นใน Watchlist</div>
                                        <p className="text-md">ลองเพิ่มหุ้นที่สนใจจากหน้า 'หุ้น'</p>
                                    </div>
                                ) : (
                                    <StockSignal
                                        stockList={favoriteStocks}
                                        onToggleFavorite={handleToggleFavorite}
                                        onSwitchChange={switchState}
                                        stock={stockDetail}
                                    />
                                )
                            )}
                            {activeMenu === 'stock' && (
                                <AllStock
                                    stockList={AllStockData}
                                    onToggleFavorite={handleToggleFavorite}
                                    onSwitchChange={switchState}
                                    stock={stockDetail}
                                />
                            )}
                            {activeMenu === 'setting' && (
                                <Setting
                                    onSwitchChange={switchState}
                                    stock={stockDetail}
                                />
                            )}
                        </>
                    )}
                </main>
            </div>
        </div>
    )
}

export default Dashboard;