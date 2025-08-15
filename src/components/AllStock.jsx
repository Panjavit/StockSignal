import React, { useState, useRef, useEffect, useMemo } from 'react';
import StockDetail from './StockDetail';
import CandlestickIcon from './../assets/CandlestickIcon';
import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react';

function AllStock({ stock, onSwitchChange, stockList, onToggleFavorite }) {
    const stockRegion = [
        { id: 1, name: 'หุ้นทั้งหมด', markets: ["CBOE", "NASDAQ", "NYSE", "AMEX", "SET", "SSE", "SZSE"] },
        { id: 2, name: 'Thailand', flag: 'https://s3-symbol-logo.tradingview.com/country/TH.svg', markets: ["SET"] },
        { id: 3, name: 'USA', flag: 'https://s3-symbol-logo.tradingview.com/country/US.svg', markets: ["CBOE", "NASDAQ", "NYSE", "AMEX"] },
        { id: 4, name: 'Mainland China', flag: 'https://s3-symbol-logo.tradingview.com/country/CN.svg', markets: ["SSE", "SZSE"] },
    ];

    const sortOptions = [
        { id: 1, name: 'Symbol' },
        { id: 2, name: 'ราคา' },
        { id: 3, name: 'สถานะ' },
        { id: 4, name: 'คำอธิบายสัญญาณ' },
        { id: 5, name: 'เวลาสัญญาณ' },
    ];

    const [switchState, setSwitchState] = useState(onSwitchChange);
    const [stockDetail, setStockDetail] = useState(stock);
    const [regionSelected, setRegionSelected] = useState(stockRegion[0]);
    const [sortSelected, setSortSelected] = useState(sortOptions[0]);
    const [sortDirection, setSortDirection] = useState('asc');
    const [currentPage, setCurrentPage] = useState(1);
    const [query, setQuery] = useState("");

    const handleToggleFavorite = (symbol) => {
        onToggleFavorite(symbol);
    };

    const stocksPerPage = 50;

    // ✅ ใช้ useMemo เพื่อกรองและเรียงลำดับข้อมูลอย่างมีประสิทธิภาพ
    // จะคำนวณใหม่ก็ต่อเมื่อข้อมูลต้นทาง (stockList, query, etc.) เปลี่ยนแปลงเท่านั้น
    const processedStocks = useMemo(() => {
        // 1. กรองตาม Region
        const regionFiltered = stockList.filter(stock =>
            regionSelected.markets.includes(stock.stockMarket)
        );

        // 2. กรองตามคำค้นหา
        const searchFiltered = query.trim() === ''
            ? regionFiltered
            : regionFiltered.filter(s =>
                s.stockSymbol.toLowerCase().includes(query.toLowerCase()) ||
                (s.EngCompanyName && s.EngCompanyName.toLowerCase().includes(query.toLowerCase()))
            );

        // 3. เรียงลำดับข้อมูล
        return [...searchFiltered].sort((a, b) => {
            let compareValue = 0;
            switch (sortSelected.id) {
                case 1: compareValue = (a.stockSymbol ?? '').localeCompare(b.stockSymbol ?? ''); break;
                case 2: compareValue = (a.stockPrice ?? 0) - (b.stockPrice ?? 0); break;
                case 3: compareValue = (a.status ?? '').localeCompare(b.status ?? ''); break;
                case 4: compareValue = (a.reason ?? '').localeCompare(b.reason ?? ''); break;
                case 5: compareValue = new Date(b.timestamp ?? 0) - new Date(a.timestamp ?? 0); break;
                default: break;
            }
            return sortDirection === 'asc' ? compareValue : -compareValue;
        });
    }, [stockList, query, regionSelected, sortSelected, sortDirection]);

    const totalPages = Math.ceil(processedStocks.length / stocksPerPage);
    const currentStocksOnPage = processedStocks.slice((currentPage - 1) * stocksPerPage, currentPage * stocksPerPage);

    // Reset page to 1 when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [query, regionSelected, sortSelected, sortDirection]);

    // Helper functions
    function getSortSymbol(optionId) {
        if (sortSelected.id !== optionId) return '⇅';
        return sortDirection === 'asc' ? '↑' : '↓';
    }
    function timeAgo(dateString) {
        if (!dateString) return '-';
        const now = new Date();
        const date = new Date(dateString);
        const diff = Math.floor((now - date) / 1000);
        if (diff < 60) return `${diff} วินาทีที่แล้ว`;
        if (diff < 3600) return `${Math.floor(diff / 60)} นาทีที่แล้ว`;
        if (diff < 86400) return `${Math.floor(diff / 3600)} ชั่วโมงที่แล้ว`;
        return `${Math.floor(diff / 86400)} วันที่แล้ว`;
    }
    function renderStatus(status) {
        if (!status) return null;
        const statusUpper = status.toUpperCase();
        const style = { fontWeight: 'bold', letterSpacing: '1px', display: 'inline-block', width: '100%', textAlign: 'center' };
        if (statusUpper === 'BUY') return <span style={{ ...style, color: '#33EBAA' }}>BUY</span>;
        if (statusUpper === 'SELL') return <span style={{ ...style, color: '#F37A87' }}>SELL</span>;
        return <span style={{ ...style, color: '#F9D96C' }}>HOLD</span>;
    }
    function getPageNumbers(currentPage, totalPages) {
        if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
        const pages = [1];
        if (currentPage > 4) pages.push('...');
        const start = Math.max(2, currentPage - 2);
        const end = Math.min(totalPages - 1, currentPage + 2);
        for (let i = start; i <= end; i++) pages.push(i);
        if (currentPage < totalPages - 3) pages.push('...');
        pages.push(totalPages);
        return pages;
    }

    return (
        <div className='p-4 text-[1.1rem]'>
            {switchState ? (
                <div className='flex relative flex-col min-h-screen'>
                    <div className='flex items-center gap-2'>
                        <div className='text-4xl text-white font-bold'>หุ้น</div>
                        <CandlestickIcon />
                    </div>
                    <div className="relative w-full max-w-md mt-5">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        {query && <button onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-200"><X size={20} /></button>}
                        <input type="text" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ค้นหา..." className="w-full pl-10 pr-10 py-2 rounded-xl bg-[#2E3241] text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500" />
                    </div>
                    <div className='flex gap-3 my-5'>
                        {stockRegion.map((region) => (
                            <button key={region.id} className={`py-2 px-4 rounded-xl font-medium transition-all text-xl flex items-center gap-2 ${regionSelected.id === region.id ? 'bg-[#6870fa] text-white' : 'bg-[#282b35] text-[#bfc3d5] hover:bg-[#393d47]'}`} onClick={() => setRegionSelected(region)}>
                                {region.flag && <img src={region.flag} alt={`${region.name} flag`} className='w-6 h-6 rounded-full object-cover' />}
                                {region.name}
                            </button>
                        ))}
                    </div>
                    <div className={`grid grid-cols-5 items-center py-3 px-4 rounded bg-[#65687a] text-white text-lg`}>
                        {sortOptions.map((option) => (
                            <div key={option.id} className={`col-span-1 flex items-center ${option.id === 1 ? 'justify-start pl-10' : 'justify-center'} cursor-pointer`} onClick={() => {
                                if (sortSelected.id === option.id) {
                                    setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
                                } else {
                                    setSortSelected(option);
                                    setSortDirection('asc');
                                }
                            }}>
                                <div>{option.name}</div>
                                <span className='ml-2'>{getSortSymbol(option.id)}</span>
                            </div>
                        ))}
                    </div>
                    <div className='divide-y divide-[#282b35] bg-[#23263b]'>
                        {currentStocksOnPage.length === 0 ? (
                            <div className="text-white text-center py-6">ไม่พบข้อมูล</div>
                        ) : (
                            currentStocksOnPage.map((stock, index) => (
                                <div key={index} className='grid grid-cols-5 border-b border-[#868686] items-center px-4 hover:bg-slate-700/50 transition-colors cursor-pointer text-lg' onClick={() => { setStockDetail(stock); setSwitchState(false); }}>
                                    <div className='col-span-1 flex items-center gap-2 font-semibold' style={{ minHeight: '56px' }}>
                                        {stock.logo && <img src={stock.logo} alt={stock.stockSymbol} className="w-9 h-9 rounded-full object-cover bg-white border border-[#393d47]" />}
                                        <div className='flex flex-col leading-snug text-white'>
                                            <div className="flex gap-1 font-bold text-white">
                                                <div className="text-white">{stock.stockSymbol.split(':').pop()}</div>
                                                
                                            </div>
                                            <span className='text-[0.85rem] font-normal text-gray-300'>{stock.EngCompanyName}</span>
                                        </div>
                                    </div>
                                    <div className='col-span-1 font-regular text-white text-center'>{stock.stockPrice ? `${new Intl.NumberFormat().format(stock.stockPrice)} ${stock.currency}` : '-'}</div>
                                    <div className='col-span-1 flex items-center justify-center'>{renderStatus(stock.status)}</div>
                                    <div className='col-span-1 text-white text-center'>{stock.reason}</div>
                                    <div className='col-span-1 flex items-center justify-center text-[#868686] relative'>
                                        <span>{timeAgo(stock.timestamp)}</span>
                                        <span className={`absolute right-[18px] top-1/2 -translate-y-1/2 text-4xl cursor-pointer transition ${stock.isFavorite ? 'text-yellow-400' : 'text-gray-500 hover:text-yellow-300'}`} onClick={(e) => { e.stopPropagation(); handleToggleFavorite(stock.stockSymbol); }} title={stock.isFavorite ? 'เลิกติดดาว' : 'ติดดาว'}>★</span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                    <div className='flex justify-center items-center space-x-2 my-4'>
                        <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="flex items-center gap-1 justify-center px-3 py-1 rounded text-white w-24 disabled:bg-gray-600 disabled:cursor-not-allowed hover:bg-[#6870FA]"><ChevronLeft className='w-4 h-4' /><span>กลับ</span></button>
                        {getPageNumbers(currentPage, totalPages).map((page, index) => (
                            <button key={index} onClick={() => page !== '...' && setCurrentPage(page)} disabled={page === '...'} className={`px-3 py-1 rounded text-white ${page === currentPage ? 'bg-[#6870FA]' : 'hover:bg-[#6870FA]/50'} disabled:cursor-default disabled:hover:bg-transparent`}>{page}</button>
                        ))}
                        <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="flex items-center justify-center gap-1 px-3 py-1 rounded text-white w-24 disabled:bg-gray-600 disabled:cursor-not-allowed hover:bg-[#6870FA]"><span>ต่อไป</span><ChevronRight className='w-4 h-4' /></button>
                    </div>
                </div>
            ) : (
                <StockDetail stock={stockDetail} />
            )}
        </div>
    )
}

export default AllStock;
