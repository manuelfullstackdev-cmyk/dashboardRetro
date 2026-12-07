/**
 * Precios en centavos para evitar errores de coma flotante.
 * `storeVisible` permite tener productos de inventario que no se listan en la tienda.
 */
export const PRODUCTS = [
    {
        id: 'cosmic-odyssey',
        sku: '001',
        title: 'Cosmic Odyssey',
        price: 5999,
        platform: 'Switch',
        genre: 'Acción',
        tags: ['Novedades', 'Acción'],
        stock: 45,
        cover: 'space',
        logo: { lines: ['COSMIC', 'ODYSSEY'], align: 'left', tone: 'cream', size: 'sm' },
        releaseYear: 2025,
        rating: 4.8,
        sold: 24,
        storeVisible: true
    },
    {
        id: 'pixel-heroes-2',
        sku: '002',
        title: 'Pixel Heroes 2',
        price: 2999,
        platform: 'PC',
        genre: 'Aventura',
        tags: ['Aventura', 'Indie', 'Novedades'],
        stock: 60,
        cover: 'knight',
        logo: { lines: ['PIXEL', 'HEROES 2'], align: 'left', tone: 'gold', size: 'sm' },
        releaseYear: 2025,
        rating: 4.6,
        sold: 29,
        storeVisible: true
    },
    {
        id: 'dungeon-master',
        sku: '003',
        title: 'Dungeon Master',
        price: 5999,
        platform: 'PS5',
        genre: 'RPG',
        tags: ['RPG', 'Novedades'],
        stock: 22,
        cover: 'dungeon',
        logo: { lines: ['DUNGEON', 'MASTER'], align: 'center', tone: 'gold', size: 'sm' },
        releaseYear: 2024,
        rating: 4.7,
        sold: 21,
        storeVisible: true
    },
    {
        id: 'racing-mania',
        sku: '004',
        title: 'Racing Mania',
        price: 3999,
        platform: 'Xbox',
        genre: 'Acción',
        tags: ['Novedades', 'Acción'],
        stock: 0,
        cover: 'racing',
        logo: { lines: ['RACING', 'MANIA'], align: 'left', tone: 'gold', size: 'sm' },
        releaseYear: 2024,
        rating: 4.1,
        sold: 18,
        storeVisible: false
    },
    {
        id: 'galaxy-invaders',
        sku: '005',
        title: 'Galaxy Invaders',
        price: 1999,
        platform: 'Switch',
        genre: 'Indie',
        tags: ['Indie', 'Acción'],
        stock: 88,
        cover: 'shooter',
        logo: { lines: ['GALAXY', 'INVADERS'], align: 'left', tone: 'cyan', size: 'sm' },
        releaseYear: 2023,
        rating: 4.3,
        sold: 15,
        storeVisible: false
    },
    {
        id: 'mystic-woods',
        sku: '006',
        title: 'Mystic Woods',
        price: 5999,
        platform: 'PC',
        genre: 'Aventura',
        tags: ['Aventura', 'Indie'],
        stock: 50,
        cover: 'forest',
        logo: { lines: ['MYSTIC', 'WOODS'], align: 'center', tone: 'green', size: 'sm' },
        releaseYear: 2023,
        rating: 4.4,
        sold: 12,
        storeVisible: false
    },
    {
        id: 'legend-of-zelda-altp',
        sku: '007',
        title: 'Legend of Zelda: ALTTP',
        price: 6999,
        platform: 'SNES',
        genre: 'Aventura',
        tags: ['Aventura', 'Clásicos'],
        stock: 12,
        cover: 'adventure',
        logo: { lines: ['ZELDA'], align: 'center', tone: 'gold' },
        releaseYear: 1991,
        rating: 4.9,
        sold: 35,
        storeVisible: true
    },
    {
        id: 'super-mario-world',
        sku: '008',
        title: 'Super Mario World',
        price: 6999,
        platform: 'SNES',
        genre: 'Clásicos',
        tags: ['Clásicos', 'Aventura'],
        stock: 30,
        cover: 'platform',
        logo: { lines: ['SUPER', 'MARIO', 'WORLD'], align: 'center', tone: 'cream', size: 'sm' },
        releaseYear: 1990,
        rating: 4.9,
        sold: 30,
        storeVisible: true
    },
    {
        id: 'chrono-trigger',
        sku: '009',
        title: 'Chrono Trigger',
        price: 7999,
        platform: 'SNES',
        genre: 'RPG',
        tags: ['RPG', 'Clásicos'],
        stock: 8,
        cover: 'clock',
        logo: { lines: ['CHRONO', 'TRIGGER'], align: 'center', tone: 'cream', size: 'sm' },
        releaseYear: 1995,
        rating: 4.9,
        sold: 31,
        storeVisible: true
    },
    {
        id: 'castlevania-iv',
        sku: '010',
        title: 'Castlevania IV',
        price: 4999,
        platform: 'SNES',
        genre: 'Acción',
        tags: ['Acción', 'Clásicos'],
        stock: 18,
        cover: 'castle',
        logo: { lines: ['CASTLEVANIA'], align: 'center', tone: 'cream', size: 'sm' },
        releaseYear: 1991,
        rating: 4.7,
        sold: 17,
        storeVisible: true
    },
    {
        id: 'street-fighter-ii',
        sku: '011',
        title: 'Street Fighter II',
        price: 3999,
        platform: 'Arcade',
        genre: 'Clásicos',
        tags: ['Clásicos', 'Acción'],
        stock: 25,
        cover: 'fighter',
        logo: { lines: ['STREET', 'FIGHTER II'], align: 'left', tone: 'red', size: 'sm' },
        releaseYear: 1991,
        rating: 4.6,
        sold: 22,
        storeVisible: true
    },
    {
        id: 'sonic-the-hedgehog-2',
        sku: '012',
        title: 'Sonic the Hedgehog 2',
        price: 2999,
        platform: 'Genesis',
        genre: 'Clásicos',
        tags: ['Clásicos'],
        stock: 40,
        cover: 'speed',
        logo: { lines: ['SONIC', 'THE HEDGEHOG 2'], align: 'left', tone: 'cream', size: 'sm' },
        releaseYear: 1992,
        rating: 4.7,
        sold: 26,
        storeVisible: true
    },
    {
        id: 'final-fantasy-iii',
        sku: '013',
        title: 'Final Fantasy III',
        price: 7999,
        platform: 'SNES',
        genre: 'RPG',
        tags: ['RPG', 'Clásicos'],
        stock: 14,
        cover: 'crystal',
        logo: { lines: ['FINAL', 'FANTASY III'], align: 'center', tone: 'cream', size: 'sm' },
        releaseYear: 1994,
        rating: 4.8,
        sold: 19,
        storeVisible: true
    },
    {
        id: 'mega-man-x',
        sku: '014',
        title: 'Mega Man X',
        price: 3999,
        platform: 'SNES',
        genre: 'Acción',
        tags: ['Acción', 'Clásicos'],
        stock: 33,
        cover: 'robot',
        logo: { lines: ['MEGA MAN', 'X'], align: 'center', tone: 'cyan', size: 'sm' },
        releaseYear: 1993,
        rating: 4.8,
        sold: 23,
        storeVisible: true
    },
    {
        id: 'galactic-wars',
        sku: '015',
        title: 'Galactic Wars',
        price: 4500,
        platform: 'Xbox',
        genre: 'Acción',
        tags: ['Acción', 'Novedades'],
        stock: 7,
        cover: 'shooter',
        logo: { lines: ['GALACTIC', 'WARS'], align: 'left', tone: 'cream', size: 'sm' },
        releaseYear: 2025,
        rating: 4.5,
        sold: 11,
        storeVisible: true
    }
];
/**
 * Alias y correos ficticios en el dominio reservado example.com.
 * No representan personas reales; no introduzcas PII real aquí.
 */
export const CLIENTS = [
    {
        id: 101,
        name: 'RetroGamer88',
        email: 'retro88@example.com',
        tier: 'Gold',
        totalSpent: 45020,
        registeredAt: '2023-01-12',
        orders: 14,
        lastOrder: '2026-05-18',
        active: true
    },
    {
        id: 102,
        name: 'PixelMasterX',
        email: 'pixelx@example.com',
        tier: 'Platinum',
        totalSpent: 89050,
        registeredAt: '2023-01-15',
        orders: 27,
        lastOrder: '2026-06-02',
        active: true
    },
    {
        id: 103,
        name: 'ConsoleFanatic',
        email: 'cfan@example.com',
        tier: 'Silver',
        totalSpent: 15000,
        registeredAt: '2023-01-20',
        orders: 6,
        lastOrder: '2025-11-09',
        active: true
    },
    {
        id: 104,
        name: 'IndieDevJen',
        email: 'jen.dev@example.com',
        tier: 'Platinum',
        totalSpent: 120075,
        registeredAt: '2023-01-25',
        orders: 38,
        lastOrder: '2026-06-11',
        active: true
    },
    {
        id: 105,
        name: 'SpeedRunnerJoe',
        email: 'joe.sr@example.com',
        tier: 'Gold',
        totalSpent: 60090,
        registeredAt: '2023-01-28',
        orders: 19,
        lastOrder: '2026-04-30',
        active: true
    },
    {
        id: 106,
        name: 'CasualPlayerL',
        email: 'claire@example.com',
        tier: 'Bronze',
        totalSpent: 7500,
        registeredAt: '2023-02-01',
        orders: 3,
        lastOrder: '2024-08-14',
        active: false
    },
    {
        id: 107,
        name: 'ArcadeQueen',
        email: 'mia@example.com',
        tier: 'Gold',
        totalSpent: 52040,
        registeredAt: '2023-02-03',
        orders: 17,
        lastOrder: '2026-05-27',
        active: true
    },
    {
        id: 108,
        name: 'RetroPapa',
        email: 'h.ortiz@example.com',
        tier: 'Silver',
        totalSpent: 21000,
        registeredAt: '2023-02-08',
        orders: 9,
        lastOrder: '2026-02-12',
        active: true
    },
    {
        id: 109,
        name: 'GlitchHunter',
        email: 'dex@example.com',
        tier: 'Platinum',
        totalSpent: 98025,
        registeredAt: '2023-02-11',
        orders: 31,
        lastOrder: '2026-06-09',
        active: true
    },
    {
        id: 110,
        name: 'PixelPaloma',
        email: 'paloma@example.com',
        tier: 'Bronze',
        totalSpent: 4550,
        registeredAt: '2023-02-14',
        orders: 2,
        lastOrder: '2023-09-01',
        active: false
    }
];
export const ORDERS = [
    {
        id: '1045',
        user: 'NovaKid',
        productId: 'chrono-trigger',
        productTitle: 'Chrono Trigger',
        amount: 7999,
        date: '2026-06-14',
        status: 'Pagado'
    },
    {
        id: '1044',
        user: 'RetroGamer88',
        productId: 'legend-of-zelda-altp',
        productTitle: 'Zelda',
        amount: 6999,
        date: '2026-06-14',
        status: 'Pagado'
    },
    {
        id: '1043',
        user: 'MarioFan99',
        productId: 'super-mario-world',
        productTitle: 'Mario World',
        amount: 6999,
        date: '2026-06-13',
        status: 'Pagado'
    },
    {
        id: '1042',
        user: 'BlueBlur',
        productId: 'sonic-the-hedgehog-2',
        productTitle: 'Sonic 2',
        amount: 2999,
        date: '2026-06-13',
        status: 'Pagado'
    },
    {
        id: '1034',
        user: 'Player1',
        productId: 'cosmic-odyssey',
        productTitle: 'Cosmic Odyssey',
        amount: 5999,
        date: '2026-06-12',
        status: 'Pagado'
    },
    {
        id: '1033',
        user: 'RetroGamer',
        productId: 'legend-of-zelda-altp',
        productTitle: 'Zelda',
        amount: 6999,
        date: '2026-06-12',
        status: 'Pagado'
    },
    {
        id: '1032',
        user: 'GameFan',
        productId: 'pixel-heroes-2',
        productTitle: 'Pixel Heroes 2',
        amount: 2999,
        date: '2026-06-11',
        status: 'Pagado'
    }
];
const ALERTS = [
    { label: 'Zelda: BOTW (3)', count: 3, tone: 'warning' },
    { label: 'Minecraft (7)', count: 7, tone: 'danger' }
];
export const DASHBOARD = {
    salesSummary: [
        { label: 'Sem 1', value: 1000000 },
        { label: 'Sem 2', value: 1500000 },
        { label: 'Sem 3', value: 1200000 },
        { label: 'Sem 4', value: 1800000 }
    ],
    salesTotal: 5500000,
    revenueTrend: [18, 22, 15, 28, 25, 34, 31, 44, 40, 52, 48, 60],
    pie: [
        { label: 'Chrono Trigger', value: 35, color: '#f2bf63' },
        { label: 'Mario', value: 25, color: '#e4554f' },
        { label: 'Sonic', value: 20, color: '#3b8ed8' },
        { label: 'Zelda', value: 10, color: '#4fcbb5' },
        { label: 'Otros', value: 10, color: '#9aa1a8' }
    ],
    registrations: [
        { label: 'Lun', value: 3 },
        { label: 'Mar', value: 5 },
        { label: 'Mié', value: 4 },
        { label: 'Jue', value: 3 },
        { label: 'Vie', value: 2 },
        { label: 'Sáb', value: 4 },
        { label: 'Dom', value: 1 }
    ],
    recentOrders: ORDERS.slice(0, 4),
    kpis: {
        avgRevenue: 4599,
        conversion: 3.2,
        activeUsers: 12450
    },
    adminKpis: {
        salesToday: 145,
        salesDelta: 12,
        revenueToday: 312000,
        ordersToday: 78
    },
    weeklySales: [
        { label: 'L1', online: 2.1, retail: 0.7, refunds: 0.2 },
        { label: 'L2', online: 3.2, retail: 1.1, refunds: 0.3 },
        { label: 'L3', online: 4.1, retail: 0.9, refunds: 0.2 },
        { label: 'L4', online: 2.8, retail: 1.2, refunds: 0.4 },
        { label: 'L5', online: 3.4, retail: 1.0, refunds: 0.2 },
        { label: 'L6', online: 4.6, retail: 1.4, refunds: 0.3 },
        { label: 'L7', online: 5.2, retail: 1.6, refunds: 0.4 },
        { label: 'L8', online: 4.8, retail: 1.3, refunds: 0.3 }
    ],
    topGames: [
        { productId: 'cosmic-odyssey', sold: 24 },
        { productId: 'pixel-heroes-2', sold: 29 },
        { productId: 'dungeon-master', sold: 21 },
        { productId: 'racing-mania', sold: 18 }
    ],
    alerts: ALERTS
};
const PLATFORM_SHARES = [
    { platform: 'Switch', share: 34, revenue: 1845000 },
    { platform: 'PC', share: 24, revenue: 1302000 },
    { platform: 'SNES', share: 18, revenue: 976000 },
    { platform: 'Xbox', share: 12, revenue: 651000 },
    { platform: 'PS5', share: 7, revenue: 379000 },
    { platform: 'Arcade', share: 3, revenue: 163000 },
    { platform: 'Genesis', share: 2, revenue: 108000 }
];
const REPORT_FILES = [
    {
        id: 'rep-mensual',
        name: 'Ventas mensuales',
        period: 'Junio 2026',
        generatedAt: '2026-06-14',
        format: 'CSV',
        rows: 418
    },
    {
        id: 'rep-clientes',
        name: 'Clientes por lealtad',
        period: 'Q2 2026',
        generatedAt: '2026-06-13',
        format: 'CSV',
        rows: 1024
    },
    {
        id: 'rep-inventario',
        name: 'Inventario crítico',
        period: '14 jun 2026',
        generatedAt: '2026-06-14',
        format: 'CSV',
        rows: 15
    },
    {
        id: 'rep-plataformas',
        name: 'Rendimiento por plataforma',
        period: '2026 YTD',
        generatedAt: '2026-06-12',
        format: 'PDF',
        rows: 7
    }
];
export const REPORTS = {
    months: [
        { month: 'Ene', revenue: 4200000, orders: 312, avgTicket: 4599, growth: 4.2 },
        { month: 'Feb', revenue: 4750000, orders: 340, avgTicket: 4680, growth: 6.1 },
        { month: 'Mar', revenue: 5120000, orders: 365, avgTicket: 4720, growth: 5.4 },
        { month: 'Abr', revenue: 4890000, orders: 351, avgTicket: 4650, growth: 2.8 },
        { month: 'May', revenue: 5500000, orders: 402, avgTicket: 4810, growth: 4.9 },
        { month: 'Jun', revenue: 5840000, orders: 418, avgTicket: 4920, growth: 7.3 }
    ],
    platforms: PLATFORM_SHARES,
    files: REPORT_FILES,
    totalRevenue: 30300000,
    totalOrders: 2188,
    avgGrowth: 5.1
};
//# sourceMappingURL=data.js.map